import numpy as np

class SilhouetteTransform:
    """
    Data augmentation for silhouette width profiles.
    
    Allowed augmentations:
    - Scale width profile by ±8% (multiply all values by random factor in [0.92, 1.08])
    - Add Gaussian noise with std=0.02 to width profile
    - Random brightness offset to width profile ±10%
    - Background randomization (placeholder)
    
    Forbidden augmentations (NOT IMPLEMENTED):
    - Horizontal/vertical flip
    - Rotation
    - Shear
    - Any geometric transform that changes the body silhouette shape
    """
    def __init__(self, scale_prob: float = 0.5, noise_prob: float = 0.5, brightness_prob: float = 0.5, bg_prob: float = 0.5):
        self.scale_prob = scale_prob
        self.noise_prob = noise_prob
        self.brightness_prob = brightness_prob
        self.bg_prob = bg_prob

    def __call__(self, X: np.ndarray) -> np.ndarray:
        # X shape: (4, 1, 256)
        X_aug = X.copy()
        
        # Scale width profile by ±8%
        if np.random.rand() < self.scale_prob:
            scale = np.random.uniform(0.92, 1.08)
            X_aug = X_aug * scale
            
        # Add Gaussian noise with std=0.02
        if np.random.rand() < self.noise_prob:
            noise = np.random.normal(0, 0.02, X_aug.shape)
            X_aug = X_aug + noise
            
        # Random brightness offset ±10%
        if np.random.rand() < self.brightness_prob:
            offset = np.random.uniform(-0.10, 0.10)
            X_aug = X_aug + offset
            
        # Background randomization (placeholder)
        if np.random.rand() < self.bg_prob:
            # Not directly applicable to width profiles, but included as placeholder
            # Could simulate background noise affecting the mask extraction
            pass
            
        return X_aug.astype(np.float32)
