#pragma once

#include "qc_types.h"

namespace fp { namespace qc {

/**
 * @brief Evaluates motion quality.
 * 
 * Algorithm:
 * - OK if flow <= t1, WARN if flow in (t1, t2], FAIL if flow > t2
 * - score = 100 * (1 - clamp01((flow - t1) / (t2 - t1)))
 * 
 * @param median_flow_magnitude Median optical flow magnitude.
 * @param t1 Lower threshold for motion.
 * @param t2 Upper threshold for motion.
 * @return MeterResult containing the motion score and status.
 */
MeterResult evaluate_motion(double median_flow_magnitude, double t1 = 0.03, double t2 = 0.06);

/**
 * @brief Runs self-tests for the motion meter.
 * @return true if all tests pass, false otherwise.
 */
bool motion_meter_self_test();

}} // namespace fp::qc
