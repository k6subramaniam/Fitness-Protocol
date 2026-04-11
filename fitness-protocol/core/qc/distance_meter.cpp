#include "distance_meter.h"
#include <cmath>
#include <numeric>

namespace fp { namespace qc {

MeterResult evaluate_distance(const std::vector<double>& distance_readings, double target) {
    if (distance_readings.empty()) {
        return {"distance", 0.0, MeterStatus::FAIL};
    }

    double sum = 0.0;
    for (double d : distance_readings) {
        sum += d;
    }
    double mean_dist = sum / distance_readings.size();

    double sq_sum = 0.0;
    for (double d : distance_readings) {
        sq_sum += (d - mean_dist) * (d - mean_dist);
    }
    double stdev = std::sqrt(sq_sum / distance_readings.size());
    double sigma_d = (mean_dist > 0.0) ? (stdev / mean_dist) : 0.0;

    double diff = std::abs(mean_dist - target);

    MeterStatus status = MeterStatus::FAIL;
    if (diff <= 0.15 && sigma_d <= 0.02) {
        status = MeterStatus::OK;
    } else if (diff <= 0.25 && sigma_d <= 0.04) {
        status = MeterStatus::WARN;
    }

    double distance_score = clamp01(1.0 - diff / 0.25) * 100.0;
    double stability_score = clamp01(1.0 - sigma_d / 0.04) * 100.0;
    double score = (distance_score + stability_score) / 2.0;

    return {"distance", score, status};
}

bool distance_meter_self_test() {
    double target = 2.10;

    // OK: diff <= 0.15, sigma_d <= 0.02
    // mean = 2.10, stdev = 0 -> diff = 0, sigma_d = 0
    std::vector<double> ok_readings(100, 2.10);
    if (evaluate_distance(ok_readings, target).status != MeterStatus::OK) return false;

    // WARN: diff <= 0.25, sigma_d <= 0.04
    // mean = 2.30 (diff = 0.20), stdev = 0
    std::vector<double> warn_readings(100, 2.30);
    if (evaluate_distance(warn_readings, target).status != MeterStatus::WARN) return false;

    // FAIL: diff > 0.25
    std::vector<double> fail_readings(100, 2.40);
    if (evaluate_distance(fail_readings, target).status != MeterStatus::FAIL) return false;

    return true;
}

}} // namespace fp::qc
