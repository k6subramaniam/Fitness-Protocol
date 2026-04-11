import numpy as np
from scipy import stats

def lins_ccc(y_true, y_pred):
    """Lin's Concordance Correlation Coefficient
    Formula: CCC = 2*cov(y,yhat) / (var(y) + var(yhat) + (mean(y)-mean(yhat))^2)
    Must return value in [-1, 1], where 1 = perfect concordance"""
    y_true = np.asarray(y_true)
    y_pred = np.asarray(y_pred)
    
    mean_t = np.mean(y_true)
    mean_p = np.mean(y_pred)
    
    var_t = np.var(y_true)
    var_p = np.var(y_pred)
    
    # Population covariance
    cov = np.cov(y_true, y_pred, bias=True)[0][1]
    
    denominator = var_t + var_p + (mean_t - mean_p)**2
    if denominator == 0:
        return 0.0
        
    ccc = (2 * cov) / denominator
    return float(np.clip(ccc, -1.0, 1.0))

def mae(y_true, y_pred):
    """Mean Absolute Error in percentage points"""
    return float(np.mean(np.abs(np.asarray(y_pred) - np.asarray(y_true))))

def bias(y_true, y_pred):
    """Mean signed error (bias) = mean(y_pred - y_true)"""
    return float(np.mean(np.asarray(y_pred) - np.asarray(y_true)))

def bland_altman(y_true, y_pred):
    """Returns: mean_diff, loa_lower, loa_upper (95% limits of agreement)
    LOA = mean_diff ± 1.96 * std(diff)"""
    diff = np.asarray(y_pred) - np.asarray(y_true)
    mean_diff = np.mean(diff)
    std_diff = np.std(diff, ddof=1)
    
    loa_lower = mean_diff - 1.96 * std_diff
    loa_upper = mean_diff + 1.96 * std_diff
    
    return float(mean_diff), float(loa_lower), float(loa_upper)

def proportional_bias_test(y_true, y_pred):
    """Linear regression of (y_pred - y_true) vs (y_pred + y_true)/2
    Returns: slope, intercept, p_value
    PASS if p_value >= 0.05 (no significant proportional bias)"""
    y_true = np.asarray(y_true)
    y_pred = np.asarray(y_pred)
    
    diff = y_pred - y_true
    avg = (y_pred + y_true) / 2.0
    
    res = stats.linregress(avg, diff)
    return float(res.slope), float(res.intercept), float(res.pvalue)

def tem(measurements_1, measurements_2):
    """Technical Error of Measurement from duplicate scans
    TEM = sqrt(sum(d^2) / (2*n)) where d = difference between duplicates"""
    m1 = np.asarray(measurements_1)
    m2 = np.asarray(measurements_2)
    
    if len(m1) == 0:
        return 0.0
        
    diff = m1 - m2
    return float(np.sqrt(np.sum(diff**2) / (2 * len(diff))))

def lsc(tem_value):
    """Least Significant Change = 2.8 * TEM (approximation)"""
    return float(2.8 * tem_value)

def stratified_metrics(y_true, y_pred, strata_masks):
    """Compute CCC, MAE, bias for each stratum
    strata_masks: dict with keys like 'M_BMI<25', 'F_BMI25-30', etc. and boolean mask arrays as values"""
    results = {}
    y_true = np.asarray(y_true)
    y_pred = np.asarray(y_pred)
    
    for name, mask in strata_masks.items():
        if np.sum(mask) > 0:
            yt = y_true[mask]
            yp = y_pred[mask]
            results[name] = {
                "ccc": lins_ccc(yt, yp),
                "mae": mae(yt, yp),
                "bias": bias(yt, yp),
                "n": int(np.sum(mask))
            }
        else:
            results[name] = {
                "ccc": None, "mae": None, "bias": None, "n": 0
            }
            
    return results
