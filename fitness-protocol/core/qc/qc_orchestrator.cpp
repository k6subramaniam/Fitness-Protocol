#include "qc_orchestrator.h"
#include "grade_engine.h"
#include "framing_meter.h"
#include "lighting_meter.h"
#include "sharpness_meter.h"
#include "motion_meter.h"
#include "occlusion_meter.h"
#include "distance_meter.h"
#include "breath_meter.h"

namespace fp { namespace qc {

QCOrchestrator::QCOrchestrator(Config config) : config_(config) {}

std::vector<MeterResult> QCOrchestrator::evaluate_single_frame(const FrameData& frame) const {
    std::vector<MeterResult> results;
    results.push_back(evaluate_framing({frame}));
    results.push_back(evaluate_lighting(frame.luma_values));
    results.push_back(evaluate_sharpness(frame.laplacian_variance, config_.sharpness_threshold_T));
    results.push_back(evaluate_motion(frame.median_flow_magnitude, config_.motion_t1, config_.motion_t2));
    results.push_back(evaluate_occlusion(frame.mask_area, frame.convex_hull_area));
    results.push_back(evaluate_distance({frame.distance_m}, config_.target_distance_m));
    results.push_back(evaluate_breath(frame.chest_excursion_mm));
    return results;
}

QCSummary QCOrchestrator::evaluate(const std::vector<FrameData>& frames) const {
    if (frames.empty()) {
        return compute_grade({});
    }
    
    std::vector<MeterResult> results;
    
    // 1. Framing: evaluates the whole sequence
    results.push_back(evaluate_framing(frames));
    
    // 2. Lighting: evaluate per frame, take worst
    MeterResult worst_lighting = {"lighting", 100.0, MeterStatus::OK};
    for (const auto& f : frames) {
        auto r = evaluate_lighting(f.luma_values);
        if (r.status == MeterStatus::FAIL) worst_lighting = r;
        else if (r.status == MeterStatus::WARN && worst_lighting.status == MeterStatus::OK) worst_lighting = r;
    }
    results.push_back(worst_lighting);
    
    // 3. Sharpness: evaluate per frame, take worst
    MeterResult worst_sharpness = {"sharpness", 100.0, MeterStatus::OK};
    for (const auto& f : frames) {
        auto r = evaluate_sharpness(f.laplacian_variance, config_.sharpness_threshold_T);
        if (r.status == MeterStatus::FAIL) worst_sharpness = r;
        else if (r.status == MeterStatus::WARN && worst_sharpness.status == MeterStatus::OK) worst_sharpness = r;
    }
    results.push_back(worst_sharpness);
    
    // 4. Motion: evaluate per frame, take worst
    MeterResult worst_motion = {"motion", 100.0, MeterStatus::OK};
    for (const auto& f : frames) {
        auto r = evaluate_motion(f.median_flow_magnitude, config_.motion_t1, config_.motion_t2);
        if (r.status == MeterStatus::FAIL) worst_motion = r;
        else if (r.status == MeterStatus::WARN && worst_motion.status == MeterStatus::OK) worst_motion = r;
    }
    results.push_back(worst_motion);
    
    // 5. Occlusion: evaluate per frame, take worst
    MeterResult worst_occlusion = {"occlusion", 100.0, MeterStatus::OK};
    for (const auto& f : frames) {
        auto r = evaluate_occlusion(f.mask_area, f.convex_hull_area);
        if (r.status == MeterStatus::FAIL) worst_occlusion = r;
        else if (r.status == MeterStatus::WARN && worst_occlusion.status == MeterStatus::OK) worst_occlusion = r;
    }
    results.push_back(worst_occlusion);
    
    // 6. Distance: evaluates the sequence of distances
    std::vector<double> distances;
    for (const auto& f : frames) distances.push_back(f.distance_m);
    results.push_back(evaluate_distance(distances, config_.target_distance_m));
    
    // 7. Breath: evaluate per frame, take worst excursion
    double max_excursion = 0.0;
    for (const auto& f : frames) {
        if (f.chest_excursion_mm > max_excursion) max_excursion = f.chest_excursion_mm;
    }
    results.push_back(evaluate_breath(max_excursion));
    
    return compute_grade(results);
}

bool QCOrchestrator::should_block_capture(const FrameData& frame) const {
    auto results = evaluate_single_frame(frame);
    for (const auto& r : results) {
        if (r.status == MeterStatus::FAIL) {
            return true;
        }
    }
    return false;
}

}} // namespace fp::qc
