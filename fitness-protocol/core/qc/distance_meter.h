#pragma once

#include "qc_types.h"
#include <vector>

namespace fp { namespace qc {

/**
 * @brief Evaluates distance quality.
 * 
 * Algorithm:
 * - mean_dist = mean(readings), sigma_d = stdev(readings) / mean_dist
 * - OK if |mean_dist - 2.10| <= 0.15 AND sigma_d <= 2%
 * - WARN if |mean_dist - 2.10| <= 0.25 OR sigma_d 2-4%
 * - FAIL otherwise
 * - score = average(distance_score, stability_score)
 *   - distance_score = clamp01(1 - |mean_dist - target| / 0.25) * 100
 *   - stability_score = clamp01(1 - sigma_d / 0.04) * 100
 * 
 * @param distance_readings Vector of distance readings in meters.
 * @param target Target distance in meters.
 * @return MeterResult containing the distance score and status.
 */
MeterResult evaluate_distance(const std::vector<double>& distance_readings, double target = 2.10);

/**
 * @brief Runs self-tests for the distance meter.
 * @return true if all tests pass, false otherwise.
 */
bool distance_meter_self_test();

}} // namespace fp::qc
