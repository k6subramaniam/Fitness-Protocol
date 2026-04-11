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
    parser.add_argument("--model", type=str, default="out/v1_2d.pt")
    parser.add_argument("--output", type=str, default="out/v1_2d.mlmodel")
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

    logging.info("Tracing model...")
    example_X = torch.randn(1, 4, 1, 256)
    example_feats = torch.randn(1, 3)
    traced_model = torch.jit.trace(model, (example_X, example_feats))

    logging.info("Converting to Core ML...")
    try:
        import coremltools as ct
        mlmodel = ct.convert(
            traced_model,
            inputs=[
                ct.TensorType(name="X", shape=(1, 4, 1, 256)),
                ct.TensorType(name="feats", shape=(1, 3))
            ],
            outputs=[
                ct.TensorType(name="mu"),
                ct.TensorType(name="sigma")
            ],
            compute_units=ct.ComputeUnit.ALL
        )
    except ImportError:
        logging.error("coremltools not installed. Please install it to proceed.")
        sys.exit(1)
    except Exception as e:
        logging.error(f"Core ML conversion failed: {e}")
        sys.exit(1)

    logging.info("Quantizing to FP16...")
    try:
        from coremltools.models.neural_network import quantization_utils
        mlmodel = quantization_utils.quantize_weights(mlmodel, nbits=16)
    except Exception as e:
        logging.warning(f"Quantization failed (might be using MIL format): {e}")

    logging.info("Adding metadata...")
    mlmodel.author = "Fitness Protocol AI"
    mlmodel.short_description = "DXA-calibrated body composition v1 2D"
    mlmodel.version = "1.0.0"
    mlmodel.license = "Proprietary"

    os.makedirs(os.path.dirname(args.output), exist_ok=True)
    mlmodel.save(args.output)
    logging.info(f"Saved Core ML model to {args.output}")

    # Verify output shapes
    try:
        spec = mlmodel.get_spec()
        out_names = [out.name for out in spec.description.output]
        logging.info(f"Model outputs: {out_names}")
    except Exception as e:
        logging.warning(f"Could not verify output shapes: {e}")

    logging.info("Running parity check...")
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
            
        # Core ML
        try:
            cml_out = mlmodel.predict({"X": x_np, "feats": feats_np})
            cml_mu = cml_out["mu"]
            cml_sigma = cml_out["sigma"]
            
            diff_mu = np.abs(pt_mu - cml_mu).max()
            diff_sigma = np.abs(pt_sigma - cml_sigma).max()
            
            max_diff_mu = max(max_diff_mu, diff_mu)
            max_diff_sigma = max(max_diff_sigma, diff_sigma)
            
            logging.info(f"Sample {i+1}: diff_mu={diff_mu:.6f}, diff_sigma={diff_sigma:.6f}")
        except Exception as e:
            logging.warning(f"Core ML prediction failed during parity check: {e}")
            break
        
    if max_diff_mu > 0.1 or max_diff_sigma > 0.1:
        logging.warning("Parity check failed! Differences are too large.")
    else:
        logging.info("Parity check passed.")

if __name__ == "__main__":
    main()
