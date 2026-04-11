#include "calibration.h"
#include <cmath>

namespace fp { namespace inference {

std::optional<CalibrationMapping> create_calibration(
    double dxa_bf_pct, double ai_bf_pct, 
    fp::qc::QCGrade current_grade, bool scale_locked,
    const std::string& timestamp
) {
    if ((current_grade != fp::qc::QCGrade::A && current_grade != fp::qc::QCGrade::B) || !scale_locked) {
        return std::nullopt;
    }
    
    return CalibrationMapping{
        dxa_bf_pct,
        ai_bf_pct,
        dxa_bf_pct - ai_bf_pct,
        current_grade,
        scale_locked,
        timestamp
    };
}

std::optional<double> apply_calibration(
    double raw_bf_pct, const CalibrationMapping& cal,
    fp::qc::QCGrade current_grade, bool scale_locked
) {
    if ((current_grade != fp::qc::QCGrade::A && current_grade != fp::qc::QCGrade::B) || !scale_locked) {
        return std::nullopt;
    }
    
    if (!is_calibration_valid(cal)) {
        return std::nullopt;
    }
    
    return raw_bf_pct + cal.offset;
}

bool requires_confirmation(double dxa_bf_pct, double ai_bf_pct) {
    return std::abs(dxa_bf_pct - ai_bf_pct) > 10.0;
}

bool is_calibration_valid(const CalibrationMapping& cal) {
    return (cal.qc_at_calibration == fp::qc::QCGrade::A || cal.qc_at_calibration == fp::qc::QCGrade::B) && cal.scale_locked_at_cal;
}

}} // namespace fp::inference
