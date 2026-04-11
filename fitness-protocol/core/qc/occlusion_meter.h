#pragma once

#include "qc_types.h"

namespace fp { namespace qc {

/**
 * @brief Evaluates occlusion quality.
 * 
 * Algorithm:
 * - hull_gap = (convex_hull_area - mask_area) / convex_hull_area
 * - OK if hull_gap <= 1.5%, WARN if 1.5-3%, FAIL if > 3%
 * - score = 100 * (1 - clamp01((hull_gap - 0.015) / 0.015))
 * 
 * @param mask_area Area of the person mask.
 * @param convex_hull_area Area of the convex hull of the person mask.
 * @return MeterResult containing the occlusion score and status.
 */
MeterResult evaluate_occlusion(double mask_area, double convex_hull_area);

/**
 * @brief Runs self-tests for the occlusion meter.
 * @return true if all tests pass, false otherwise.
 */
bool occlusion_meter_self_test();

}} // namespace fp::qc
