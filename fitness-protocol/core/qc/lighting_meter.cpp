#include "lighting_meter.h"
#include <algorithm>
#include <numeric>

namespace fp { namespace qc {

MeterResult evaluate_lighting(const std::vector<float>& luma_values) {
    if (luma_values.empty()) {
        return {"lighting", 0.0, MeterStatus::FAIL};
    }

    double sum = 0.0;
    for (float v : luma_values) {
        sum += v;
    }
    double mean_Y = sum / luma_values.size();

    std::vector<float> sorted_luma = luma_values;
    std::sort(sorted_luma.begin(), sorted_luma.end());
    
    // Conceptually apply a 5x5 median filter by taking a robust minimum (e.g., 5th percentile)
    // to ignore isolated noisy dark pixels.
    size_t min_idx = static_cast<size_t>(sorted_luma.size() * 0.05);
    if (min_idx >= sorted_luma.size()) min_idx = sorted_luma.size() - 1;
    double min_Y = sorted_luma[min_idx];

    double U = (mean_Y > 0.0) ? (min_Y / mean_Y) : 0.0;

    MeterStatus status = MeterStatus::FAIL;
    if (U >= 0.55 && mean_Y >= 0.35 && mean_Y <= 0.75) {
        status = MeterStatus::OK;
    } else if (U >= 0.45 && mean_Y >= 0.25 && mean_Y <= 0.85) {
        status = MeterStatus::WARN;
    }

    double score = clamp01((U - 0.45) / 0.15) * 100.0;

    return {"lighting", score, status};
}

bool lighting_meter_self_test() {
    // OK case: U >= 0.55, mean in [0.35, 0.75]
    std::vector<float> ok_luma(100, 0.5f);
    auto res1 = evaluate_lighting(ok_luma);
    if (res1.status != MeterStatus::OK) return false;

    // WARN case: U >= 0.45, mean in [0.25, 0.85] but not OK
    std::vector<float> warn_luma;
    for (int i = 0; i < 100; ++i) {
        warn_luma.push_back(0.30f);
    }
    for (int i = 0; i < 6; ++i) {
        warn_luma[i] = 0.15f; // U = 0.15 / 0.30 = 0.5
    }
    auto res2 = evaluate_lighting(warn_luma);
    if (res2.status != MeterStatus::WARN) return false;

    // FAIL case: U < 0.45
    std::vector<float> fail_luma(100, 0.5f);
    for (int i = 0; i < 6; ++i) {
        fail_luma[i] = 0.1f; // U = 0.1 / 0.5 = 0.2 < 0.45
    }
    auto res3 = evaluate_lighting(fail_luma);
    if (res3.status != MeterStatus::FAIL) return false;

    return true;
}

}} // namespace fp::qc
