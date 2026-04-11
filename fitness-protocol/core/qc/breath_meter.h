#pragma once

#include "qc_types.h"

namespace fp { namespace qc {

/**
 * @brief Evaluates breath quality based on chest excursion.
 * 
 * Algorithm:
 * - OK if <= 3mm, WARN if 3-6mm, FAIL if > 6mm
 * - score = 100 * (1 - clamp01((excursion_mm - 3) / 3))
 * 
 * @param excursion_mm Peak-to-peak chest/abdomen displacement in mm.
 * @return MeterResult containing the breath score and status.
 */
MeterResult evaluate_breath(double excursion_mm);

/**
 * @brief Runs self-tests for the breath meter.
 * @return true if all tests pass, false otherwise.
 */
bool breath_meter_self_test();

}} // namespace fp::qc
