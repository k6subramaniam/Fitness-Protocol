#include "ci_math.h"
#include <cmath>

namespace fp { namespace inference {

std::optional<double> ci90_from_sigma(double sigma_model, fp::qc::QCGrade grade) {
    if (grade == fp::qc::QCGrade::D) {
        return std::nullopt;
    }
    
    double grade_factor = 1.0;
    if (grade == fp::qc::QCGrade::A) {
        grade_factor = 1.00;
    } else if (grade == fp::qc::QCGrade::B) {
        grade_factor = 1.20;
    } else if (grade == fp::qc::QCGrade::C) {
        grade_factor = 1.40;
    }
    
    return 1.645 * sigma_model * grade_factor;
}

std::optional<CI90Bounds> compute_ci90_bounds(double bf_estimate, double sigma_model, fp::qc::QCGrade grade) {
    auto half_width = ci90_from_sigma(sigma_model, grade);
    if (!half_width) {
        return std::nullopt;
    }
    
    return CI90Bounds{
        bf_estimate - *half_width,
        bf_estimate + *half_width,
        *half_width
    };
}

double compute_lsc(double tem) {
    return 2.8 * tem;
}

bool change_exceeds_lsc(double bf_old, double bf_new, double lsc) {
    return std::abs(bf_new - bf_old) > lsc;
}

}} // namespace fp::inference
