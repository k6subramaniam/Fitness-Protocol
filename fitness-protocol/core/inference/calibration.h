#pragma once

#include <string>
#include <optional>
#include "../qc/qc_types.h"

namespace fp { namespace inference {

struct CalibrationMapping {
    double dxa_bf_pct;           // User's DXA-measured body fat %
    double ai_bf_pct;            // AI estimate at time of calibration
    double offset;               // dxa_bf_pct - ai_bf_pct
    fp::qc::QCGrade qc_at_calibration; // Must be A or B
    bool scale_locked_at_cal;    // Must be true
    std::string created_at;      // ISO 8601
};

/**
 * @brief Creates a new calibration mapping.
 * @return std::nullopt if conditions are not met (grade must be A/B, scale must be locked).
 */
std::optional<CalibrationMapping> create_calibration(
    double dxa_bf_pct, double ai_bf_pct, 
    fp::qc::QCGrade current_grade, bool scale_locked,
    const std::string& timestamp
);

/**
 * @brief Applies calibration to a raw estimate.
 * @return std::nullopt if current conditions don't allow calibration.
 */
std::optional<double> apply_calibration(
    double raw_bf_pct, const CalibrationMapping& cal,
    fp::qc::QCGrade current_grade, bool scale_locked
);

/**
 * @brief Checks if the offset is large enough to require user confirmation.
 * @return true if |dxa - ai| > 10.0 percentage points.
 */
bool requires_confirmation(double dxa_bf_pct, double ai_bf_pct);

/**
 * @brief Validates that a calibration mapping is still applicable.
 * @return true if it was created with grade A/B and scale locked.
 */
bool is_calibration_valid(const CalibrationMapping& cal);

}} // namespace fp::inference
