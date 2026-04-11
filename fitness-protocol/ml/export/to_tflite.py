import os
import sys
import json
import argparse
import torch
import numpy as np
import logging

# Add training dir to path to import model
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '../training')))
from train_v1_2d import TinySilhouetteNet

logging.basicConfig(level=logging.INFO, format='%(levelname)s: %(message)s')

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--model", type=str, default="out/v1_2d.pt")
    parser.add_argument("--outdir", type=str, default="out")
    args = parser.parse_args()

    if not os.path.exists(args.model):
        logging.error(f"Model file not found: {args.model}")
        sys.exit(1)

    logging.info("Loading PyTorch model...")
    model = TinySilhouetteNet()
    try:
        model.load_state_dict(torch.load(args.model, map_location="cpu"))
    except Exception as e:
        logging.error(f"Failed to load model weights: {e}")
        sys.exit(1)
        
    model.eval()

    os.makedirs(args.outdir, exist_ok=True)
    onnx_path = os.path.join(args.outdir, "v1_2d.onnx")
    tf_path = os.path.join(args.outdir, "v1_2d_tf")
    tflite_fp16_path = os.path.join(args.outdir, "v1_2d_fp16.tflite")
    tflite_int8_path = os.path.join(args.outdir, "v1_2d_int8.tflite")
    metadata_path = os.path.join(args.outdir, "model.json")

    logging.info("Exporting to ONNX...")
    example_X = torch.randn(1, 4, 1, 256)
    example_feats = torch.randn(1, 3)
    
    try:
        torch.onnx.export(
            model,
            (example_X, example_feats),
            onnx_path,
            export_params=True,
            opset_version=13,
            do_constant_folding=True,
            input_names=['X', 'feats'],
            output_names=['mu', 'sigma']
        )
    except Exception as e:
        logging.error(f"ONNX export failed: {e}")
        sys.exit(1)

    logging.info("Converting ONNX to TensorFlow SavedModel...")
    try:
        import onnx
        from onnx_tf.backend import prepare
        onnx_model = onnx.load(onnx_path)
        tf_rep = prepare(onnx_model)
        tf_rep.export_graph(tf_path)
    except ImportError:
        logging.error("onnx or onnx-tf not installed. Please install them to proceed.")
        sys.exit(1)
    except Exception as e:
        logging.error(f"ONNX to TF conversion failed: {e}")
        sys.exit(1)

    logging.info("Converting SavedModel to TFLite (FP16)...")
    try:
        import tensorflow as tf
        converter = tf.lite.TFLiteConverter.from_saved_model(tf_path)
        converter.optimizations = [tf.lite.Optimize.DEFAULT]
        converter.target_spec.supported_types = [tf.float16]
        tflite_fp16_model = converter.convert()
        with open(tflite_fp16_path, "wb") as f:
            f.write(tflite_fp16_model)
        logging.info(f"Saved FP16 TFLite model to {tflite_fp16_path}")
    except Exception as e:
        logging.error(f"TFLite FP16 conversion failed: {e}")
        sys.exit(1)

    logging.info("Converting SavedModel to TFLite (INT8)...")
    try:
        def representative_dataset():
            for _ in range(100):
                x = np.random.randn(1, 4, 1, 256).astype(np.float32)
                feats = np.random.randn(1, 3).astype(np.float32)
                yield [x, feats]

        converter_int8 = tf.lite.TFLiteConverter.from_saved_model(tf_path)
        converter_int8.optimizations = [tf.lite.Optimize.DEFAULT]
        converter_int8.representative_dataset = representative_dataset
        # Ensure full INT8 quantization
        converter_int8.target_spec.supported_ops = [tf.lite.OpsSet.TFLITE_BUILTINS_INT8]
        converter_int8.inference_input_type = tf.float32  # Keep float32 inputs for ease of use
        converter_int8.inference_output_type = tf.float32
        tflite_int8_model = converter_int8.convert()
        with open(tflite_int8_path, "wb") as f:
            f.write(tflite_int8_model)
        logging.info(f"Saved INT8 TFLite model to {tflite_int8_path}")
    except Exception as e:
        logging.error(f"TFLite INT8 conversion failed: {e}")
        # Not exiting here as INT8 is optional

    logging.info("Creating metadata file...")
    metadata = {
        "model_name": "v1_2d_bodycomp",
        "version": "1.0.0",
        "input_shapes": {"X": [1, 4, 1, 256], "feats": [1, 3]},
        "output_names": ["mu", "sigma"],
        "normalization": {"type": "none"},
        "description": "DXA-calibrated body composition v1 2D"
    }
    with open(metadata_path, "w") as f:
        json.dump(metadata, f, indent=2)
    logging.info(f"Saved metadata to {metadata_path}")

    logging.info("Running parity check vs PyTorch...")
    try:
        interpreter = tf.lite.Interpreter(model_path=tflite_fp16_path)
        interpreter.allocate_tensors()
        input_details = interpreter.get_input_details()
        output_details = interpreter.get_output_details()

        # Map inputs by shape
        x_idx = None
        feats_idx = None
        for detail in input_details:
            if list(detail['shape']) == [1, 4, 1, 256]:
                x_idx = detail['index']
            elif list(detail['shape']) == [1, 3]:
                feats_idx = detail['index']
                
        if x_idx is None or feats_idx is None:
            logging.error("Could not map TFLite inputs by shape.")
            sys.exit(1)
            
        # Map outputs by name or order
        mu_idx = None
        sigma_idx = None
        for detail in output_details:
            if 'mu' in detail['name'].lower():
                mu_idx = detail['index']
            elif 'sigma' in detail['name'].lower():
                sigma_idx = detail['index']
                
        if mu_idx is None or sigma_idx is None:
            mu_idx = output_details[0]['index']
            sigma_idx = output_details[1]['index']

        max_diff_mu = 0.0
        max_diff_sigma = 0.0
        
        for i in range(5):
            x_np = np.random.randn(1, 4, 1, 256).astype(np.float32)
            feats_np = np.random.randn(1, 3).astype(np.float32)
            
            # PyTorch
            with torch.no_grad():
                pt_mu, pt_sigma = model(torch.from_numpy(x_np), torch.from_numpy(feats_np))
                pt_mu = pt_mu.numpy()
                pt_sigma = pt_sigma.numpy()
                
            # TFLite
            interpreter.set_tensor(x_idx, x_np)
            interpreter.set_tensor(feats_idx, feats_np)
            interpreter.invoke()
            tf_mu = interpreter.get_tensor(mu_idx)
            tf_sigma = interpreter.get_tensor(sigma_idx)
            
            diff_mu = np.abs(pt_mu - tf_mu).max()
            diff_sigma = np.abs(pt_sigma - tf_sigma).max()
            
            max_diff_mu = max(max_diff_mu, diff_mu)
            max_diff_sigma = max(max_diff_sigma, diff_sigma)
            
            logging.info(f"Sample {i+1}: diff_mu={diff_mu:.6f}, diff_sigma={diff_sigma:.6f}")
            
        if max_diff_mu > 0.1 or max_diff_sigma > 0.1:
            logging.warning("Parity check failed! Differences are too large.")
        else:
            logging.info("Parity check passed.")
            
    except Exception as e:
        logging.error(f"Parity check failed: {e}")

if __name__ == "__main__":
    main()
