#include <iostream>
#include <cassert>
#include <vector>
#include "qc_types.h"
#include "grade_engine.h"
#include "qc_orchestrator.h"
#include "framing_meter.h"
#include "lighting_meter.h"
#include "sharpness_meter.h"
#include "motion_meter.h"
#include "occlusion_meter.h"
#include "distance_meter.h"
#include "breath_meter.h"

using namespace fp::qc;

// Helper to create a MeterResult
MeterResult make_meter(const std::string& name, MeterStatus status) {
    return {name, 100.0, status};
}

void test_all_ok_returns_grade_A() {
    std::vector<MeterResult> meters = {
        make_meter("m1", MeterStatus::OK),
        make_meter("m2", MeterStatus::OK),
        make_meter("m3", MeterStatus::OK)
    };
    QCSummary summary = compute_grade(meters);
    assert(summary.grade == QCGrade::A);
}

void test_one_warn_returns_grade_A() {
    std::vector<MeterResult> meters = {
        make_meter("m1", MeterStatus::WARN),
        make_meter("m2", MeterStatus::OK),
        make_meter("m3", MeterStatus::OK)
    };
    QCSummary summary = compute_grade(meters);
    assert(summary.grade == QCGrade::A);
}

void test_two_warns_returns_grade_B() {
    std::vector<MeterResult> meters = {
        make_meter("m1", MeterStatus::WARN),
        make_meter("m2", MeterStatus::WARN),
        make_meter("m3", MeterStatus::OK)
    };
    QCSummary summary = compute_grade(meters);
    assert(summary.grade == QCGrade::B);
}

void test_three_warns_returns_grade_C() {
    std::vector<MeterResult> meters = {
        make_meter("m1", MeterStatus::WARN),
        make_meter("m2", MeterStatus::WARN),
        make_meter("m3", MeterStatus::WARN)
    };
    QCSummary summary = compute_grade(meters);
    assert(summary.grade == QCGrade::C);
}

void test_one_fail_returns_grade_D() {
    std::vector<MeterResult> meters = {
        make_meter("m1", MeterStatus::FAIL),
        make_meter("m2", MeterStatus::OK),
        make_meter("m3", MeterStatus::OK)
    };
    QCSummary summary = compute_grade(meters);
    assert(summary.grade == QCGrade::D);
}

void test_one_fail_two_warns_returns_grade_D() {
    std::vector<MeterResult> meters = {
        make_meter("m1", MeterStatus::FAIL),
        make_meter("m2", MeterStatus::WARN),
        make_meter("m3", MeterStatus::WARN)
    };
    QCSummary summary = compute_grade(meters);
    assert(summary.grade == QCGrade::D);
}

void test_seven_ok_returns_grade_A() {
    std::vector<MeterResult> meters;
    for (int i = 0; i < 7; ++i) {
        meters.push_back(make_meter("m" + std::to_string(i), MeterStatus::OK));
    }
    QCSummary summary = compute_grade(meters);
    assert(summary.grade == QCGrade::A);
}

void test_grade_A_ci_factor_is_1_00() {
    assert(grade_to_ci_factor(QCGrade::A) == 1.00);
}

void test_grade_B_ci_factor_is_1_20() {
    assert(grade_to_ci_factor(QCGrade::B) == 1.20);
}

void test_grade_C_ci_factor_is_1_40() {
    assert(grade_to_ci_factor(QCGrade::C) == 1.40);
}

void test_grade_D_ci_factor_is_negative_1() {
    assert(grade_to_ci_factor(QCGrade::D) == -1.0);
}

void test_grade_D_is_not_valid_for_estimate() {
    QCSummary summary;
    summary.grade = QCGrade::D;
    assert(!summary.is_valid_for_estimate());
}

void test_grade_A_is_valid_for_calibration() {
    QCSummary summary;
    summary.grade = QCGrade::A;
    assert(summary.is_valid_for_calibration());
}

void test_grade_C_is_not_valid_for_calibration() {
    QCSummary summary;
    summary.grade = QCGrade::C;
    assert(!summary.is_valid_for_calibration());
}

void test_orchestrator_perfect_frames_returns_grade_A() {
    QCOrchestrator::Config config;
    QCOrchestrator orchestrator(config);
    
    FrameData frame;
    frame.mask_touches_top_margin = false;
    frame.mask_touches_bottom_margin = false;
    frame.pose_head_detected = true;
    frame.pose_ankle_detected = true;
    frame.wrist_distance_from_torso_pct = 0.2;
    frame.luma_values = {0.5f, 0.5f, 0.5f, 0.5f, 0.5f}; // mean 0.5, min 0.5 -> U=1.0
    frame.laplacian_variance = 150.0; // > 100
    frame.median_flow_magnitude = 0.01; // < 0.03
    frame.mask_area = 1000.0;
    frame.convex_hull_area = 1010.0; // gap < 0.015
    frame.distance_m = 2.10; // exact target
    frame.chest_excursion_mm = 2.0; // < 3
    frame.person_conf = 0.9;
    
    std::vector<FrameData> frames = {frame, frame};
    QCSummary summary = orchestrator.evaluate(frames);
    assert(summary.grade == QCGrade::A);
}

void test_orchestrator_blocks_capture_on_fail() {
    QCOrchestrator::Config config;
    QCOrchestrator orchestrator(config);
    
    FrameData frame;
    frame.mask_touches_top_margin = true; // FAIL framing
    frame.mask_touches_bottom_margin = false;
    frame.pose_head_detected = true;
    frame.pose_ankle_detected = true;
    frame.wrist_distance_from_torso_pct = 0.2;
    frame.luma_values = {0.5f, 0.5f, 0.5f};
    frame.laplacian_variance = 150.0;
    frame.median_flow_magnitude = 0.01;
    frame.mask_area = 1000.0;
    frame.convex_hull_area = 1010.0;
    frame.distance_m = 2.10;
    frame.chest_excursion_mm = 2.0;
    frame.person_conf = 0.9;
    
    assert(orchestrator.should_block_capture(frame));
}

void test_orchestrator_allows_capture_on_warn() {
    QCOrchestrator::Config config;
    QCOrchestrator orchestrator(config);
    
    FrameData frame;
    frame.mask_touches_top_margin = false;
    frame.mask_touches_bottom_margin = false;
    frame.pose_head_detected = true;
    frame.pose_ankle_detected = true;
    frame.wrist_distance_from_torso_pct = 0.2;
    frame.luma_values = {0.5f, 0.5f, 0.5f};
    frame.laplacian_variance = 150.0;
    frame.median_flow_magnitude = 0.04; // WARN motion (0.03 < x < 0.06)
    frame.mask_area = 1000.0;
    frame.convex_hull_area = 1010.0;
    frame.distance_m = 2.10;
    frame.chest_excursion_mm = 2.0;
    frame.person_conf = 0.9;
    
    assert(!orchestrator.should_block_capture(frame));
}

int main() {
    std::cout << "Running QC tests..." << std::endl;
    
    test_all_ok_returns_grade_A();
    test_one_warn_returns_grade_A();
    test_two_warns_returns_grade_B();
    test_three_warns_returns_grade_C();
    test_one_fail_returns_grade_D();
    test_one_fail_two_warns_returns_grade_D();
    test_seven_ok_returns_grade_A();
    
    test_grade_A_ci_factor_is_1_00();
    test_grade_B_ci_factor_is_1_20();
    test_grade_C_ci_factor_is_1_40();
    test_grade_D_ci_factor_is_negative_1();
    
    test_grade_D_is_not_valid_for_estimate();
    test_grade_A_is_valid_for_calibration();
    test_grade_C_is_not_valid_for_calibration();
    
    test_orchestrator_perfect_frames_returns_grade_A();
    test_orchestrator_blocks_capture_on_fail();
    test_orchestrator_allows_capture_on_warn();

    assert(framing_meter_self_test());
    assert(lighting_meter_self_test());
    assert(sharpness_meter_self_test());
    assert(motion_meter_self_test());
    assert(occlusion_meter_self_test());
    assert(distance_meter_self_test());
    assert(breath_meter_self_test());
    
    std::cout << "All tests passed successfully!" << std::endl;
    return 0;
}
