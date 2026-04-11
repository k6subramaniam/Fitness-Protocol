#pragma once

#include <optional>
#include "../qc/qc_types.h"

namespace fp { namespace inference {

struct CI90Bounds {
    double lower;
    double upper;
    double half_width;
};

/**
 * @brief Returns the half-width of the 90% confidence interval.
 * @param sigma_model The model's uncertainty estimate.
 * @param grade The QC grade of the scan.
 * @return The half-width, or std::nullopt if grade is D.
 */
std::optional<double> ci90_from_sigma(double sigma_model, fp::qc::QCGrade grade);

/**
 * @brief Computes full CI bounds around an estimate.
 * @param bf_estimate The body fat percentage estimate.
 * @param sigma_model The model's uncertainty estimate.
 * @param grade The QC grade of the scan.
 * @return The CI bounds, or std::nullopt if grade is D.
 */
std::optional<CI90Bounds> compute_ci90_bounds(double bf_estimate, double sigma_model, fp::qc::QCGrade grade);

/**
 * @brief Computes the Least Significant Change (LSC).
 * @param tem Typical Error of Measurement.
 * @return The LSC value.
 */
double compute_lsc(double tem);

/**
 * @brief Checks if a change exceeds the LSC.
 * @param bf_old The previous body fat percentage.
 * @param bf_new The new body fat percentage.
 * @param lsc The Least Significant Change.
 * @return True if the absolute change is greater than LSC.
 */
bool change_exceeds_lsc(double bf_old, double bf_new, double lsc);

}} // namespace fp::inference
