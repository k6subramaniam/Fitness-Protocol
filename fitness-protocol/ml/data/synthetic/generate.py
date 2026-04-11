import os
import argparse
import numpy as np
import pandas as pd
import uuid

def synth_profile(kind: str = "front", bf: float = 20.0, noise: float = 0.02) -> np.ndarray:
    """
    Generate a synthetic width profile (256,) based on body fat percentage.
    Higher BF → wider waist, less defined shoulder-waist transition.
    Crude heuristic:
    - shoulders width ≈ 0.52 + random noise
    - hips width ≈ 0.50 + random noise
    - waist width ≈ 0.38 + 0.001*bf + random noise
    - Width varies with height position using Gaussian curves
    """
    x = np.linspace(0, 1, 256)
    profile = np.zeros_like(x)
    
    # Shoulders (top, x ~ 0.8)
    shoulders_w = 0.52 + np.random.normal(0, noise)
    profile += shoulders_w * np.exp(-((x - 0.8)**2) / 0.02)
    
    # Waist (middle, x ~ 0.5)
    waist_w = 0.38 + 0.001 * bf + np.random.normal(0, noise)
    profile += waist_w * np.exp(-((x - 0.5)**2) / 0.05)
    
    # Hips (bottom, x ~ 0.3)
    hips_w = 0.50 + np.random.normal(0, noise)
    profile += hips_w * np.exp(-((x - 0.3)**2) / 0.03)
    
    # Legs (x ~ 0.1)
    legs_w = 0.30 + np.random.normal(0, noise)
    profile += legs_w * np.exp(-((x - 0.1)**2) / 0.05)
    
    # Add global noise
    profile += np.random.normal(0, noise, size=profile.shape)
    return profile.astype(np.float32)

def build_dataset(out_root: str, n: int = 500):
    """
    Generate n synthetic subjects with:
    - 4 views each (front, sideL, back, sideR) saved as .npy
    - labels.csv with: scan_id, bf_dxa_pct, height_cm, bmi, sex
    - BF% distribution: normal(22, 7) clipped to [5, 45]
    - Height: 170 + 10*randn cm
    - BMI: 25 + 5*randn
    - Sex: alternating M/F
    """
    os.makedirs(out_root, exist_ok=True)
    images_dir = os.path.join(out_root, "images")
    os.makedirs(images_dir, exist_ok=True)
    
    records = []
    views = ["front", "sideL", "back", "sideR"]
    
    for i in range(n):
        scan_id = str(uuid.uuid4())
        bf_dxa_pct = np.clip(np.random.normal(22, 7), 5, 45)
        height_cm = 170 + 10 * np.random.randn()
        bmi = 25 + 5 * np.random.randn()
        sex = "M" if i % 2 == 0 else "F"
        weight_kg = bmi * ((height_cm / 100) ** 2)
        
        subj_dir = os.path.join(images_dir, scan_id)
        os.makedirs(subj_dir, exist_ok=True)
        
        for view in views:
            profile = synth_profile(kind=view, bf=bf_dxa_pct)
            np.save(os.path.join(subj_dir, f"{view}.npy"), profile)
            
        records.append({
            "scan_id": scan_id,
            "bf_dxa_pct": bf_dxa_pct,
            "height_cm": height_cm,
            "weight_kg": weight_kg,
            "sex": sex,
            "bmi": bmi,
            "device_family": "iPhone13,2"
        })
        
    df = pd.DataFrame(records)
    df.to_csv(os.path.join(out_root, "labels.csv"), index=False)
    print(f"Generated {n} synthetic subjects in {out_root}")

if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--output", type=str, default="data_synth")
    parser.add_argument("--n", type=int, default=500)
    args = parser.parse_args()
    build_dataset(args.output, args.n)
