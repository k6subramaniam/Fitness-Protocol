#include "motion_meter.h"

namespace fp { namespace qc {

MeterResult evaluate_motion(double median_flow_magnitude, double t1, double t2) {
    double flow = median_flow_magnitude;

    MeterStatus status = MeterStatus::FAIL;
    if (flow <= t1) {
        status = MeterStatus::OK;
    } else if (flow <= t2) {
        status = MeterStatus::WARN;
    }

    double score = 100.0 * (1.0 - clamp01((flow - t1) / (t2 - t1)));

    return {"motion", score, status};
}

bool motion_meter_self_test() {
    double t1 = 0.03;
    double t2 = 0.06;

    if (evaluate_motion(0.02, t1, t2).status != MeterStatus::OK) return false;
    if (evaluate_motion(0.03, t1, t2).status != MeterStatus::OK) return false;
    if (evaluate_motion(0.04, t1, t2).status != MeterStatus::WARN) return false;
    if (evaluate_motion(0.06, t1, t2).status != MeterStatus::WARN) return false;
    if (evaluate_motion(0.07, t1, t2).status != MeterStatus::FAIL) return false;

    return true;
}

}} // namespace fp::qc
