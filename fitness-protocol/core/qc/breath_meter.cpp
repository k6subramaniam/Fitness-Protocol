#include "breath_meter.h"

namespace fp { namespace qc {

MeterResult evaluate_breath(double excursion_mm) {
    MeterStatus status = MeterStatus::FAIL;
    if (excursion_mm <= 3.0) {
        status = MeterStatus::OK;
    } else if (excursion_mm <= 6.0) {
        status = MeterStatus::WARN;
    }

    double score = 100.0 * (1.0 - clamp01((excursion_mm - 3.0) / 3.0));

    return {"breath", score, status};
}

bool breath_meter_self_test() {
    if (evaluate_breath(2.0).status != MeterStatus::OK) return false;
    if (evaluate_breath(3.0).status != MeterStatus::OK) return false;
    if (evaluate_breath(4.0).status != MeterStatus::WARN) return false;
    if (evaluate_breath(6.0).status != MeterStatus::WARN) return false;
    if (evaluate_breath(7.0).status != MeterStatus::FAIL) return false;

    return true;
}

}} // namespace fp::qc
