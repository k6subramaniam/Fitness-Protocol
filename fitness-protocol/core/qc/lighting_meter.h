#pragma once

#include "qc_types.h"
#include <vector>

namespace fp { namespace qc {

/**
 * @brief Evaluates lighting quality over a sequence of luma values.
 * 
 * Algorithm:
 * - Apply 5x5 median filter conceptually (sort neighborhoods, take median)
 * - uniformity U = min(filtered_Y) / mean(filtered_Y)
 * - OK if U >= 0.55 AND mean(Y) in [0.35, 0.75]
 * - WARN if U >= 0.45 AND mean(Y) in [0.25, 0.85] but not OK
 * - FAIL otherwise
 * - score = clamp01((U - 0.45) / 0.15) * 100
 * 
 * @param luma_values Vector of luma values (Y channel within person mask, normalized 0-1).
 * @return MeterResult containing the lighting score and status.
 */
MeterResult evaluate_lighting(const std::vector<float>& luma_values);

/**
 * @brief Runs self-tests for the lighting meter.
 * @return true if all tests pass, false otherwise.
 */
bool lighting_meter_self_test();

}} // namespace fp::qc
