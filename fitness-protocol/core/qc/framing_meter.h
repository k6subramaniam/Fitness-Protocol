#pragma once

#include "qc_types.h"
#include <vector>

namespace fp { namespace qc {

/**
 * @brief Evaluates framing quality over a sequence of frames.
 * 
 * Algorithm:
 * - full_body_visible = head_visible && feet_visible && hands_clear
 *   - head_visible: !mask_touches_top_margin AND pose_head_detected
 *   - feet_visible: !mask_touches_bottom_margin AND pose_ankle_detected
 *   - hands_clear: wrist_distance_from_torso_pct >= 0.02
 * - score = 100 * (valid_frames / total_frames)
 * - Thresholds: OK >= 98%, WARN 95-98%, FAIL < 95%
 * 
 * @param frames Vector of FrameData to evaluate.
 * @return MeterResult containing the framing score and status.
 */
MeterResult evaluate_framing(const std::vector<FrameData>& frames);

/**
 * @brief Runs self-tests for the framing meter.
 * @return true if all tests pass, false otherwise.
 */
bool framing_meter_self_test();

}} // namespace fp::qc
