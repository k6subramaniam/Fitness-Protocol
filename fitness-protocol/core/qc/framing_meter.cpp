#include "framing_meter.h"
#include <cmath>

namespace fp { namespace qc {

MeterResult evaluate_framing(const std::vector<FrameData>& frames) {
    if (frames.empty()) {
        return {"framing", 0.0, MeterStatus::FAIL};
    }

    int valid_frames = 0;
    for (const auto& frame : frames) {
        bool head_visible = !frame.mask_touches_top_margin && frame.pose_head_detected;
        bool feet_visible = !frame.mask_touches_bottom_margin && frame.pose_ankle_detected;
        bool hands_clear = frame.wrist_distance_from_torso_pct >= 0.02;

        if (head_visible && feet_visible && hands_clear) {
            valid_frames++;
        }
    }

    double ratio = static_cast<double>(valid_frames) / frames.size();
    double score = 100.0 * ratio;

    MeterStatus status = MeterStatus::FAIL;
    if (ratio >= 0.98) {
        status = MeterStatus::OK;
    } else if (ratio >= 0.95) {
        status = MeterStatus::WARN;
    }

    return {"framing", score, status};
}

bool framing_meter_self_test() {
    FrameData ok_frame;
    ok_frame.mask_touches_top_margin = false;
    ok_frame.mask_touches_bottom_margin = false;
    ok_frame.pose_head_detected = true;
    ok_frame.pose_ankle_detected = true;
    ok_frame.wrist_distance_from_torso_pct = 0.05;

    FrameData fail_frame = ok_frame;
    fail_frame.mask_touches_top_margin = true;

    // OK: 100% valid
    std::vector<FrameData> ok_input(100, ok_frame);
    auto res1 = evaluate_framing(ok_input);
    if (res1.status != MeterStatus::OK) return false;

    // WARN: 96% valid
    std::vector<FrameData> warn_input(96, ok_frame);
    warn_input.insert(warn_input.end(), 4, fail_frame);
    auto res2 = evaluate_framing(warn_input);
    if (res2.status != MeterStatus::WARN) return false;

    // FAIL: 90% valid
    std::vector<FrameData> fail_input(90, ok_frame);
    fail_input.insert(fail_input.end(), 10, fail_frame);
    auto res3 = evaluate_framing(fail_input);
    if (res3.status != MeterStatus::FAIL) return false;

    return true;
}

}} // namespace fp::qc
