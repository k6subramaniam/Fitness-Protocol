#include "sharpness_meter.h"

namespace fp { namespace qc {

MeterResult evaluate_sharpness(double laplacian_variance, double device_threshold_T) {
    double S = laplacian_variance;
    double T = device_threshold_T;

    MeterStatus status = MeterStatus::FAIL;
    if (S >= T) {
        status = MeterStatus::OK;
    } else if (S >= 0.9 * T) {
        status = MeterStatus::WARN;
    }

    double score = clamp01(S / T) * 100.0;

    return {"sharpness", score, status};
}

bool sharpness_meter_self_test() {
    double T = 100.0;
    
    if (evaluate_sharpness(105.0, T).status != MeterStatus::OK) return false;
    if (evaluate_sharpness(100.0, T).status != MeterStatus::OK) return false;
    if (evaluate_sharpness(95.0, T).status != MeterStatus::WARN) return false;
    if (evaluate_sharpness(90.0, T).status != MeterStatus::WARN) return false;
    if (evaluate_sharpness(85.0, T).status != MeterStatus::FAIL) return false;

    return true;
}

}} // namespace fp::qc
