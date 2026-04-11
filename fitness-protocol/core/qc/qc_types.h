#pragma once

#include <string>
#include <map>
#include <vector>
#include <cmath>
#include <algorithm>
#include <optional>

namespace fp { namespace qc {

enum class MeterStatus { OK, WARN, FAIL };
enum class QCGrade { A, B, C, D };

struct MeterResult {
    std::string meter_name;
    double score;          // 0-100
    MeterStatus status;
};

struct FrameData {
    // Per-frame inputs for QC computation
    bool mask_touches_top_margin;
    bool mask_touches_bottom_margin;
    bool pose_head_detected;
    bool pose_ankle_detected;
    double wrist_distance_from_torso_pct;  // fraction of body height
    std::vector<float> luma_values;         // Y channel within person mask
    double laplacian_variance;              // sharpness measure
    double median_flow_magnitude;           // optical flow
    double mask_area;
    double convex_hull_area;
    double distance_m;                      // from depth sensor
    double chest_excursion_mm;              // breath measure
    double person_conf;                     // segmentation confidence
};

struct QCSummary {
    QCGrade grade;
    std::map<std::string, MeterResult> meters;
    
    double grade_factor() const {
        switch (grade) {
            case QCGrade::A: return 1.00;
            case QCGrade::B: return 1.20;
            case QCGrade::C: return 1.40;
            case QCGrade::D: return -1.0;
        }
        return -1.0;
    }

    bool is_valid_for_estimate() const {
        return grade != QCGrade::D;
    }

    bool is_valid_for_calibration() const {
        return grade == QCGrade::A || grade == QCGrade::B;
    }

    std::string grade_string() const {
        switch (grade) {
            case QCGrade::A: return "A";
            case QCGrade::B: return "B";
            case QCGrade::C: return "C";
            case QCGrade::D: return "D";
        }
        return "Unknown";
    }
};

// Utility
inline double clamp01(double x) {
    return std::max(0.0, std::min(1.0, x));
}

}} // namespace fp::qc
