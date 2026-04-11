#pragma once

#include <string>
#include "../qc/qc_types.h"

namespace fp { namespace inference {

/**
 * @brief Deterministic method selection for inference.
 * 
 * Logic:
 * - If grade is A or B, AND scale_locked is true, AND wants_regions is true -> return "3D"
 * - All other cases -> return "2D"
 * 
 * @param grade The QC grade of the scan.
 * @param scale_locked True if the scale is locked.
 * @param wants_regions True if the user requested regional analysis.
 * @return "3D" or "2D"
 */
std::string choose_method(fp::qc::QCGrade grade, bool scale_locked, bool wants_regions);

}} // namespace fp::inference
