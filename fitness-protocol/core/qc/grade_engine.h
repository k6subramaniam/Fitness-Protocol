#pragma once

#include "qc_types.h"
#include <vector>
#include <string>

namespace fp { namespace qc {

QCSummary compute_grade(const std::vector<MeterResult>& meters);
std::string grade_to_string(QCGrade grade);
double grade_to_ci_factor(QCGrade grade);

}} // namespace fp::qc
