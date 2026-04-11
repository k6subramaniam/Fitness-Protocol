import torch
import torch.nn.functional as F
from typing import Optional

def huber_loss(yhat: torch.Tensor, y: torch.Tensor, delta: float = 1.0) -> torch.Tensor:
    """Huber loss for BF% prediction — robust to outliers"""
    return F.huber_loss(yhat, y, delta=delta)

def combined_loss(mu: torch.Tensor, sigma: torch.Tensor, y: torch.Tensor, 
                  circumferences_pred: Optional[torch.Tensor] = None, 
                  circumferences_true: Optional[torch.Tensor] = None) -> torch.Tensor:
    """
    Combined training loss:
    - Huber(mu, y, delta=1.0) for BF% 
    - 0.05 * sigma.mean() as uncertainty regularizer
    - Optional: L2 loss for circumference predictions
    - Optional: small bias penalty |mean(mu - y)|
    """
    # Huber loss for BF% prediction
    loss_bf = huber_loss(mu, y, delta=1.0)
    
    # Uncertainty regularizer
    loss_unc = 0.05 * sigma.mean()
    
    total_loss = loss_bf + loss_unc
    
    # Optional: L2 loss for circumference predictions
    if circumferences_pred is not None and circumferences_true is not None:
        loss_circ = F.mse_loss(circumferences_pred, circumferences_true)
        total_loss += 0.1 * loss_circ
        
    # Optional: small bias penalty
    bias_penalty = torch.abs(torch.mean(mu - y))
    total_loss += 0.1 * bias_penalty
    
    return total_loss
