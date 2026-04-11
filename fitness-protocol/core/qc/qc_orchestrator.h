#pragma once

#include "qc_types.h"
#include <vector>

namespace fp { namespace qc {

class QCOrchestrator {
public:
    // Configuration
    struct Config {
        double sharpness_threshold_T = 100.0;  // device-calibrated
        double motion_t1 = 0.03;
        double motion_t2 = 0.06;
        double target_distance_m = 2.10;
    };
    
    QCOrchestrator(Config config);
    
    // Run all meters on a sequence of frames
    QCSummary evaluate(const std::vector<FrameData>& frames) const;
    
    // Run single-frame evaluation for real-time HUD (returns per-meter scores)
    std::vector<MeterResult> evaluate_single_frame(const FrameData& frame) const;
    
    // Check if capture should be blocked (any meter in FAIL for this frame)
    bool should_block_capture(const FrameData& frame) const;

private:
    Config config_;
};

}} // namespace fp::qc
