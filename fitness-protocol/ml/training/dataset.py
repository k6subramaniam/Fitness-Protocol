import os
import torch
import pandas as pd
import numpy as np
from torch.utils.data import Dataset
from typing import Tuple, Optional, Callable

class SilhouetteDataset(Dataset):
    """
    Loads width profile arrays (.npy) for 4 views per subject.
    Views: front, sideL, back, sideR
    Each profile is a float32 array of shape (256,) — normalized width at each height position.
    
    CSV columns: scan_id, bf_dxa_pct, height_cm, weight_kg, sex, bmi, device_family
    Image path: {root}/images/{scan_id}/{view}.npy
    
    Returns:
        X: tensor (4, 1, 256) — 4 views, 1 channel, 256 height positions
        feats: tensor (3,) — [height_cm/200, bmi/50, 1.0 if M else 0.0]
        y: tensor (1,) — bf_dxa_pct ground truth
    """
    def __init__(self, csv_file: str, root_dir: str, transform: Optional[Callable] = None):
        self.data_frame = pd.read_csv(csv_file)
        self.root_dir = root_dir
        self.transform = transform
        self.views = ['front', 'sideL', 'back', 'sideR']

    def __len__(self) -> int:
        return len(self.data_frame)

    def __getitem__(self, idx: int) -> Tuple[torch.Tensor, torch.Tensor, torch.Tensor]:
        if torch.is_tensor(idx):
            idx = idx.tolist()

        row = self.data_frame.iloc[idx]
        scan_id = str(row['scan_id'])
        
        profiles = []
        for view in self.views:
            npy_path = os.path.join(self.root_dir, 'images', scan_id, f"{view}.npy")
            if os.path.exists(npy_path):
                profile = np.load(npy_path).astype(np.float32)
            else:
                # Fallback if missing, though dataset should be complete
                profile = np.zeros(256, dtype=np.float32)
            profiles.append(profile)
        
        # Shape: (4, 1, 256)
        X = np.stack(profiles, axis=0)
        X = np.expand_dims(X, axis=1) # Add channel dim
        
        if self.transform:
            X = self.transform(X)
            
        X_tensor = torch.tensor(X, dtype=torch.float32)
        
        height_cm = float(row['height_cm'])
        bmi = float(row['bmi'])
        sex_val = 1.0 if str(row['sex']).upper().startswith('M') else 0.0
        
        feats = torch.tensor([height_cm / 200.0, bmi / 50.0, sex_val], dtype=torch.float32)
        y = torch.tensor([float(row['bf_dxa_pct'])], dtype=torch.float32)
        
        return X_tensor, feats, y
