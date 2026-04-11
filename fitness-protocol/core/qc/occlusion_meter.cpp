#include "occlusion_meter.h"

namespace fp { namespace qc {

MeterResult evaluate_occlusion(double mask_area, double convex_hull_area) {
    if (convex_hull_area <= 0.0) {
        return {"occlusion", 0.0, MeterStatus::FAIL};
    }

    double hull_gap = (convex_hull_area - mask_area) / convex_hull_area;

    MeterStatus status = MeterStatus::FAIL;
    if (hull_gap <= 0.015) {
        status = MeterStatus::OK;
    } else if (hull_gap <= 0.03) {
        status = MeterStatus::WARN;
    }

    double score = 100.0 * (1.0 - clamp01((hull_gap - 0.015) / 0.015));

    return {"occlusion", score, status};
}

bool occlusion_meter_self_test() {
    // OK: gap <= 0.015
    if (evaluate_occlusion(99.0, 100.0).status != MeterStatus::OK) return false; // gap = 0.01
    if (evaluate_occlusion(98.5, 100.0).status != MeterStatus::OK) return false; // gap = 0.015

    // WARN: gap 0.015 - 0.03
    if (evaluate_occlusion(98.0, 100.0).status != MeterStatus::WARN) return false; // gap = 0.02
    if (evaluate_occlusion(97.0, 100.0).status != MeterStatus::WARN) return false; // gap = 0.03

    // FAIL: gap > 0.03
    if (evaluate_occlusion(96.0, 100.0).status != MeterStatus::FAIL) return false; // gap = 0.04

    return true;
}

}} // namespace fp::qc
