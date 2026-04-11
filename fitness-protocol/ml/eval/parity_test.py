import os
import sys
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
    parser.add_argument("--pytorch", type=str, default="out/v1_2d.pt")
    parser.add_argument("--coreml", type=str, default="out/v1_2d.mlmodel")
    parser.add_argument("--tflite", type=str, default="out/v1_2d_fp16.tflite")
    args = parser.parse_args()

    # 1. Load PyTorch
    logging.info("Loading PyTorch model...")
    pt_model = TinySilhouetteNet()
    try:
        pt_model.load_state_dict(torch.load(args.pytorch, map_location="cpu"))
        pt_model.eval()
    except Exception as e:
        logging.error(f"Failed to load PyTorch model: {e}")
        sys.exit(1)

    # 2. Load CoreML
    logging.info("Loading CoreML model...")
    try:
        import coremltools as ct
        cml_model = ct.models.MLModel(args.coreml)
    except ImportError:
        logging.error("coremltools not installed. Cannot verify CoreML parity.")
        cml_model = None
    except Exception as e:
        logging.error(f"Failed to load CoreML model: {e}")
        sys.exit(1)

    # 3. Load TFLite
    logging.info("Loading TFLite model...")
    try:
        import tensorflow as tf
        interpreter = tf.lite.Interpreter(model_path=args.tflite)
        interpreter.allocate_tensors()
        input_details = interpreter.get_input_details()
        output_details = interpreter.get_output_details()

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
            
    except ImportError:
        logging.error("tensorflow not installed. Cannot verify TFLite parity.")
        interpreter = None
    except Exception as e:
        logging.error(f"Failed to load TFLite model: {e}")
        sys.exit(1)

    logging.info("Running parity checks on 100 random inputs...")
    
    max_delta_bf_cml = 0.0
    max_delta_sigma_cml = 0.0
    sum_delta_bf_cml = 0.0
    
    max_delta_bf_tfl = 0.0
    max_delta_sigma_tfl = 0.0
    sum_delta_bf_tfl = 0.0
    
    failed = False

    for i in range(100):
        x_np = np.random.randn(1, 4, 1, 256).astype(np.float32)
        feats_np = np.random.randn(1, 3).astype(np.float32)
        
        # PyTorch
        with torch.no_grad():
            pt_mu, pt_sigma = pt_model(torch.from_numpy(x_np), torch.from_numpy(feats_np))
            pt_mu = pt_mu.numpy()
            pt_sigma = pt_sigma.numpy()
            
        # CoreML
        if cml_model is not None:
            try:
                cml_out = cml_model.predict({"X": x_np, "feats": feats_np})
                cml_mu = cml_out["mu"]
                cml_sigma = cml_out["sigma"]
                
                delta_bf_cml = np.abs(pt_mu - cml_mu).max()
                delta_sigma_cml = np.abs(pt_sigma - cml_sigma).max()
                
                max_delta_bf_cml = max(max_delta_bf_cml, delta_bf_cml)
                max_delta_sigma_cml = max(max_delta_sigma_cml, delta_sigma_cml)
                sum_delta_bf_cml += delta_bf_cml
                
                if delta_bf_cml > 0.1 or delta_sigma_cml > 0.1:
                    logging.error(f"Sample {i+1} FAILED CoreML: BF_diff={delta_bf_cml:.4f}, Sigma_diff={delta_sigma_cml:.4f}")
                    failed = True
            except Exception as e:
                logging.error(f"CoreML prediction failed: {e}")
                sys.exit(1)
            
        # TFLite
        if interpreter is not None:
            try:
                interpreter.set_tensor(x_idx, x_np)
                interpreter.set_tensor(feats_idx, feats_np)
                interpreter.invoke()
                tfl_mu = interpreter.get_tensor(mu_idx)
                tfl_sigma = interpreter.get_tensor(sigma_idx)
                
                delta_bf_tfl = np.abs(pt_mu - tfl_mu).max()
                delta_sigma_tfl = np.abs(pt_sigma - tfl_sigma).max()
                
                max_delta_bf_tfl = max(max_delta_bf_tfl, delta_bf_tfl)
                max_delta_sigma_tfl = max(max_delta_sigma_tfl, delta_sigma_tfl)
                sum_delta_bf_tfl += delta_bf_tfl
                
                if delta_bf_tfl > 0.1 or delta_sigma_tfl > 0.1:
                    logging.error(f"Sample {i+1} FAILED TFLite: BF_diff={delta_bf_tfl:.4f}, Sigma_diff={delta_sigma_tfl:.4f}")
                    failed = True
            except Exception as e:
                logging.error(f"TFLite prediction failed: {e}")
                sys.exit(1)

    mean_delta_bf_cml = sum_delta_bf_cml / 100.0
    mean_delta_bf_tfl = sum_delta_bf_tfl / 100.0

    logging.info("--- Parity Report ---")
    if cml_model is not None:
        logging.info(f"CoreML - Max Delta BF%: {max_delta_bf_cml:.6f}")
        logging.info(f"CoreML - Mean Delta BF%: {mean_delta_bf_cml:.6f}")
        logging.info(f"CoreML - Max Delta Sigma: {max_delta_sigma_cml:.6f}")
    
    if interpreter is not None:
        logging.info(f"TFLite - Max Delta BF%: {max_delta_bf_tfl:.6f}")
        logging.info(f"TFLite - Mean Delta BF%: {mean_delta_bf_tfl:.6f}")
        logging.info(f"TFLite - Max Delta Sigma: {max_delta_sigma_tfl:.6f}")
    
    if failed or max_delta_bf_cml > 0.1 or max_delta_bf_tfl > 0.1:
        logging.error("Parity check FAILED. Differences exceeded 0.1 threshold.")
        sys.exit(1)
    else:
        logging.info("Parity check PASSED.")
        sys.exit(0)

if __name__ == "__main__":
    main()
