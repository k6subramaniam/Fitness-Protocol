#pragma once

#include "qc_types.h"

namespace fp { namespace qc {

/**
 * @brief Evaluates sharpness quality.
 * 
 * Algorithm:
 * - S = laplacian_variance
 * - OK if S >= T, WARN if S >= 0.9*T, FAIL if S < 0.9*T
 * - score = clamp01(S / T) * 100
 * 
 * @param laplacian_variance Pre-computed laplacian variance.
 * @param device_threshold_T Device-specific threshold.
 * @return MeterResult containing the sharpness score and status.
 */
MeterResult evaluate_sharpness(double laplacian_variance, double device_threshold_T);

/**
 * @brief Runs self-tests for the sharpness meter.
 * @return true if all tests pass, false otherwise.
 */
bool sharpness_meter_self_test();

}} // namespace fp::qc
