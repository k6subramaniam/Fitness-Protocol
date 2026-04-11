#include "grade_engine.h"

namespace fp { namespace qc {

QCSummary compute_grade(const std::vector<MeterResult>& meters) {
    int warn_count = 0;
    int fail_count = 0;
    
    QCSummary summary;
    for (const auto& m : meters) {
        if (m.status == MeterStatus::WARN) warn_count++;
        if (m.status == MeterStatus::FAIL) fail_count++;
        summary.meters[m.meter_name] = m;
    }
    
    if (fail_count > 0) {
        summary.grade = QCGrade::D;
    } else if (warn_count == 0 || warn_count == 1) {
        summary.grade = QCGrade::A;
    } else if (warn_count == 2) {
        summary.grade = QCGrade::B;
    } else {
        summary.grade = QCGrade::C;
    }
    
    return summary;
}

std::string grade_to_string(QCGrade grade) {
    switch (grade) {
        case QCGrade::A: return "A";
        case QCGrade::B: return "B";
        case QCGrade::C: return "C";
        case QCGrade::D: return "D";
    }
    return "Unknown";
}

double grade_to_ci_factor(QCGrade grade) {
    switch (grade) {
        case QCGrade::A: return 1.00;
        case QCGrade::B: return 1.20;
        case QCGrade::C: return 1.40;
        case QCGrade::D: return -1.0;
    }
    return -1.0;
}

}} // namespace fp::qc
