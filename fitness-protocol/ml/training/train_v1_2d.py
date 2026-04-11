import os
import json
import random
import argparse
import math
import numpy as np
import torch
import torch.nn as nn
import torch.optim as optim
from torch.utils.data import DataLoader

from dataset import SilhouetteDataset
from augmentations import SilhouetteTransform
from losses import combined_loss

def ccc(predictions: torch.Tensor, targets: torch.Tensor) -> float:
    """Lin's Concordance Correlation Coefficient — primary validation metric"""
    pred_mean = torch.mean(predictions)
    target_mean = torch.mean(targets)
    
    pred_var = torch.var(predictions, unbiased=False)
    target_var = torch.var(targets, unbiased=False)
    
    cov = torch.mean((predictions - pred_mean) * (targets - target_mean))
    
    numerator = 2 * cov
    denominator = pred_var + target_var + (pred_mean - target_mean)**2
    
    if denominator == 0:
        return 0.0
    return (numerator / denominator).item()

class TinySilhouetteNet(nn.Module):
    """
    Model architecture (EXACT — TinySilhouetteNet):
    - Input: X (B, 4, 1, 256) + feats (B, 3)
    - Per-view encoder: Conv1d(1→16, k=7, pad=3) → ReLU → MaxPool(2) →
                        Conv1d(16→32, k=5, pad=2) → ReLU → MaxPool(2) →
                        Conv1d(32→64, k=5, pad=2) → ReLU → AdaptiveAvgPool(1)
    - View FC: Linear(64→64) with ReLU
    - View fusion: mean across 4 views (simple average)
    - Concatenate with 3 anthropometric features → Linear(64+3=67, 128) → ReLU → Dropout(0.2)
    - Head mean: Linear(128, 1) → BF% estimate
    - Head sigma: Linear(128, 1) → clamp(-4, 2) → exp → uncertainty
    """
    def __init__(self):
        super().__init__()
        # Per-view encoder
        self.encoder = nn.Sequential(
            nn.Conv1d(1, 16, kernel_size=7, padding=3),
            nn.ReLU(),
            nn.MaxPool1d(2),
            nn.Conv1d(16, 32, kernel_size=5, padding=2),
            nn.ReLU(),
            nn.MaxPool1d(2),
            nn.Conv1d(32, 64, kernel_size=5, padding=2),
            nn.ReLU(),
            nn.AdaptiveAvgPool1d(1)
        )
        self.view_fc = nn.Sequential(
            nn.Linear(64, 64),
            nn.ReLU()
        )
        self.fusion_fc = nn.Sequential(
            nn.Linear(64 + 3, 128),
            nn.ReLU(),
            nn.Dropout(0.2)
        )
        self.head_mean = nn.Linear(128, 1)
        self.head_sigma = nn.Linear(128, 1)

    def forward(self, X: torch.Tensor, feats: torch.Tensor) -> Tuple[torch.Tensor, torch.Tensor]:
        B, V, C, L = X.shape # B, 4, 1, 256
        
        # Reshape to process all views in batch
        X_flat = X.view(B * V, C, L)
        
        # Encode
        enc = self.encoder(X_flat) # (B*V, 64, 1)
        enc = enc.view(B * V, 64)
        
        # View FC
        v_feat = self.view_fc(enc) # (B*V, 64)
        
        # Reshape back and mean pool across views
        v_feat = v_feat.view(B, V, 64)
        fused = torch.mean(v_feat, dim=1) # (B, 64)
        
        # Concat with anthropometric features
        combined = torch.cat([fused, feats], dim=1) # (B, 67)
        
        # FC
        hidden = self.fusion_fc(combined) # (B, 128)
        
        # Heads
        mu = self.head_mean(hidden)
        sigma_raw = self.head_sigma(hidden)
        sigma = torch.exp(torch.clamp(sigma_raw, -4.0, 2.0))
        
        return mu, sigma

class EMA:
    """EMA shadow weights"""
    def __init__(self, model: nn.Module, decay: float = 0.999):
        self.model = model
        self.decay = decay
        self.shadow = {}
        self.backup = {}
        self.register()

    def register(self):
        for name, param in self.model.named_parameters():
            if param.requires_grad:
                self.shadow[name] = param.data.clone()

    def update(self):
        for name, param in self.model.named_parameters():
            if param.requires_grad:
                assert name in self.shadow
                new_average = (1.0 - self.decay) * param.data + self.decay * self.shadow[name]
                self.shadow[name] = new_average.clone()

    def apply_shadow(self):
        for name, param in self.model.named_parameters():
            if param.requires_grad:
                self.backup[name] = param.data
                param.data = self.shadow[name]

    def restore(self):
        for name, param in self.model.named_parameters():
            if param.requires_grad:
                param.data = self.backup[name]
        self.backup = {}

def get_lr_multiplier(step: int, total_steps: int, warmup_steps: int) -> float:
    """Cosine annealing with warmup"""
    if step < warmup_steps:
        return float(step) / float(max(1, warmup_steps))
    progress = float(step - warmup_steps) / float(max(1, total_steps - warmup_steps))
    return 0.5 * (1.0 + math.cos(math.pi * progress))

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--train_csv", type=str, required=True)
    parser.add_argument("--val_csv", type=str, required=True)
    parser.add_argument("--root", type=str, required=True)
    parser.add_argument("--outdir", type=str, default="out")
    parser.add_argument("--epochs", type=int, default=150)
    parser.add_argument("--seed", type=int, default=42)
    parser.add_argument("--batch_size", type=int, default=64)
    args = parser.parse_args()

    os.makedirs(args.outdir, exist_ok=True)

    # Seeds
    torch.manual_seed(args.seed)
    np.random.seed(args.seed)
    random.seed(args.seed)

    # Data
    train_dataset = SilhouetteDataset(args.train_csv, args.root, transform=SilhouetteTransform())
    val_dataset = SilhouetteDataset(args.val_csv, args.root, transform=None)
    
    train_loader = DataLoader(train_dataset, batch_size=args.batch_size, shuffle=True, num_workers=4)
    val_loader = DataLoader(val_dataset, batch_size=args.batch_size, shuffle=False, num_workers=4)

    # Model
    device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
    model = TinySilhouetteNet().to(device)
    ema = EMA(model, decay=0.999)

    # Optimizer
    optimizer = optim.AdamW(model.parameters(), lr=3e-4, weight_decay=1e-4)
    
    # Scheduler (Cosine with warmup)
    total_steps = args.epochs * len(train_loader)
    warmup_steps = 5 * len(train_loader)
    scheduler = optim.lr_scheduler.LambdaLR(optimizer, lr_lambda=lambda step: get_lr_multiplier(step, total_steps, warmup_steps))

    best_ccc = -1.0
    patience_counter = 0
    patience = 15

    for epoch in range(args.epochs):
        model.train()
        train_losses = []
        
        for X, feats, y in train_loader:
            X, feats, y = X.to(device), feats.to(device), y.to(device)
            
            optimizer.zero_grad()
            mu, sigma = model(X, feats)
            loss = combined_loss(mu, sigma, y)
            
            loss.backward()
            torch.nn.utils.clip_grad_norm_(model.parameters(), max_norm=1.0)
            optimizer.step()
            scheduler.step()
            ema.update()
            
            train_losses.append(loss.item())
            
        # Validation
        ema.apply_shadow()
        model.eval()
        val_preds = []
        val_targets = []
        
        with torch.no_grad():
            for X, feats, y in val_loader:
                X, feats, y = X.to(device), feats.to(device), y.to(device)
                mu, _ = model(X, feats)
                val_preds.append(mu.cpu())
                val_targets.append(y.cpu())
                
        val_preds = torch.cat(val_preds)
        val_targets = torch.cat(val_targets)
        
        val_ccc = ccc(val_preds, val_targets)
        val_mae = torch.mean(torch.abs(val_preds - val_targets)).item()
        val_bias = torch.mean(val_preds - val_targets).item()
        
        ema.restore()
        
        avg_train_loss = np.mean(train_losses)
        print(f"Epoch {epoch+1:03d}/{args.epochs} | Train Loss: {avg_train_loss:.4f} | Val CCC: {val_ccc:.4f} | Val MAE: {val_mae:.4f} | Val Bias: {val_bias:.4f}")
        
        if val_ccc > best_ccc:
            best_ccc = val_ccc
            patience_counter = 0
            ema.apply_shadow()
            torch.save(model.state_dict(), os.path.join(args.outdir, "v1_2d.pt"))
            ema.restore()
            
            summary = {
                "best_epoch": epoch + 1,
                "val_ccc": val_ccc,
                "val_mae": val_mae,
                "val_bias": val_bias,
                "hyperparameters": {
                    "batch_size": args.batch_size,
                    "epochs": args.epochs,
                    "seed": args.seed
                }
            }
            with open(os.path.join(args.outdir, "training_summary.json"), "w") as f:
                json.dump(summary, f, indent=2)
        else:
            patience_counter += 1
            
        if patience_counter >= patience:
            print(f"Early stopping triggered after {epoch+1} epochs.")
            break

if __name__ == "__main__":
    main()
