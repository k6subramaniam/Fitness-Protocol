#include <iostream>
#include <cassert>
#include <cmath>
#include "chooser.h"
#include "ci_math.h"
#include "calibration.h"

using namespace fp::inference;
using namespace fp::qc;

// Helper for float comparison
bool approx_equal(double a, double b, double epsilon = 1e-5) {
    return std::abs(a - b) < epsilon;
}

// --- Chooser Tests ---

void test_chooser_gradeA_locked_regions_returns_3D() {
    assert(choose_method(QCGrade::A, true, true) == "3D");
}

void test_chooser_gradeB_locked_regions_returns_3D() {
    assert(choose_method(QCGrade::B, true, true) == "3D");
}

void test_chooser_gradeC_locked_regions_returns_2D() {
    assert(choose_method(QCGrade::C, true, true) == "2D");
}

void test_chooser_gradeD_locked_regions_returns_2D() {
    assert(choose_method(QCGrade::D, true, true) == "2D");
}

void test_chooser_gradeA_unlocked_regions_returns_2D() {
    assert(choose_method(QCGrade::A, false, true) == "2D");
}

void test_chooser_gradeA_locked_noregions_returns_2D() {
    assert(choose_method(QCGrade::A, true, false) == "2D");
}

// --- CI Math Tests ---

void test_ci90_gradeA_sigma1_returns_1_645() {
    auto hw = ci90_from_sigma(1.0, QCGrade::A);
    assert(hw.has_value());
    assert(approx_equal(*hw, 1.645));
}

void test_ci90_gradeB_sigma1_returns_1_974() {
    auto hw = ci90_from_sigma(1.0, QCGrade::B);
    assert(hw.has_value());
    assert(approx_equal(*hw, 1.974)); // 1.645 * 1.20
}

void test_ci90_gradeC_sigma1_returns_2_303() {
    auto hw = ci90_from_sigma(1.0, QCGrade::C);
    assert(hw.has_value());
    assert(approx_equal(*hw, 2.303)); // 1.645 * 1.40
}

void test_ci90_gradeD_returns_nullopt() {
    auto hw = ci90_from_sigma(1.0, QCGrade::D);
    assert(!hw.has_value());
}

void test_ci90_bounds_symmetric_around_estimate() {
    auto bounds = compute_ci90_bounds(20.0, 1.0, QCGrade::A);
    assert(bounds.has_value());
    assert(approx_equal(bounds->lower, 20.0 - 1.645));
    assert(approx_equal(bounds->upper, 20.0 + 1.645));
    assert(approx_equal(bounds->half_width, 1.645));
}

void test_lsc_computation() {
    assert(approx_equal(compute_lsc(1.0), 2.8));
    assert(approx_equal(compute_lsc(2.0), 5.6));
}

void test_change_exceeds_lsc_true() {
    assert(change_exceeds_lsc(20.0, 23.0, 2.8) == true);
}

void test_change_exceeds_lsc_false() {
    assert(change_exceeds_lsc(20.0, 21.0, 2.8) == false);
}

// --- Calibration Tests ---

void test_create_calibration_gradeA_locked_succeeds() {
    auto cal = create_calibration(20.0, 18.0, QCGrade::A, true, "2026-04-10T12:00:00Z");
    assert(cal.has_value());
    assert(approx_equal(cal->offset, 2.0));
}

void test_create_calibration_gradeC_fails() {
    auto cal = create_calibration(20.0, 18.0, QCGrade::C, true, "2026-04-10T12:00:00Z");
    assert(!cal.has_value());
}

void test_create_calibration_unlocked_fails() {
    auto cal = create_calibration(20.0, 18.0, QCGrade::A, false, "2026-04-10T12:00:00Z");
    assert(!cal.has_value());
}

void test_apply_calibration_gradeA_applies_offset() {
    CalibrationMapping cal{20.0, 18.0, 2.0, QCGrade::A, true, "2026-04-10T12:00:00Z"};
    auto result = apply_calibration(19.0, cal, QCGrade::A, true);
    assert(result.has_value());
    assert(approx_equal(*result, 21.0));
}

void test_apply_calibration_gradeC_returns_nullopt() {
    CalibrationMapping cal{20.0, 18.0, 2.0, QCGrade::A, true, "2026-04-10T12:00:00Z"};
    auto result = apply_calibration(19.0, cal, QCGrade::C, true);
    assert(!result.has_value());
}

void test_apply_calibration_unlocked_returns_nullopt() {
    CalibrationMapping cal{20.0, 18.0, 2.0, QCGrade::A, true, "2026-04-10T12:00:00Z"};
    auto result = apply_calibration(19.0, cal, QCGrade::A, false);
    assert(!result.has_value());
}

void test_requires_confirmation_large_offset_true() {
    assert(requires_confirmation(30.0, 15.0) == true);
    assert(requires_confirmation(15.0, 30.0) == true);
}

void test_requires_confirmation_small_offset_false() {
    assert(requires_confirmation(20.0, 18.0) == false);
    assert(requires_confirmation(18.0, 20.0) == false);
}

void test_offset_calculation_positive() {
    auto cal = create_calibration(25.0, 20.0, QCGrade::A, true, "2026-04-10T12:00:00Z");
    assert(cal.has_value());
    assert(approx_equal(cal->offset, 5.0));
}

void test_offset_calculation_negative() {
    auto cal = create_calibration(20.0, 25.0, QCGrade::A, true, "2026-04-10T12:00:00Z");
    assert(cal.has_value());
    assert(approx_equal(cal->offset, -5.0));
}

int main() {
    std::cout << "Running Inference tests..." << std::endl;

    // Chooser
    test_chooser_gradeA_locked_regions_returns_3D();
    test_chooser_gradeB_locked_regions_returns_3D();
    test_chooser_gradeC_locked_regions_returns_2D();
    test_chooser_gradeD_locked_regions_returns_2D();
    test_chooser_gradeA_unlocked_regions_returns_2D();
    test_chooser_gradeA_locked_noregions_returns_2D();

    // CI Math
    test_ci90_gradeA_sigma1_returns_1_645();
    test_ci90_gradeB_sigma1_returns_1_974();
    test_ci90_gradeC_sigma1_returns_2_303();
    test_ci90_gradeD_returns_nullopt();
    test_ci90_bounds_symmetric_around_estimate();
    test_lsc_computation();
    test_change_exceeds_lsc_true();
    test_change_exceeds_lsc_false();

    // Calibration
    test_create_calibration_gradeA_locked_succeeds();
    test_create_calibration_gradeC_fails();
    test_create_calibration_unlocked_fails();
    test_apply_calibration_gradeA_applies_offset();
    test_apply_calibration_gradeC_returns_nullopt();
    test_apply_calibration_unlocked_returns_nullopt();
    test_requires_confirmation_large_offset_true();
    test_requires_confirmation_small_offset_false();
    test_offset_calculation_positive();
    test_offset_calculation_negative();

    std::cout << "All Inference tests passed successfully!" << std::endl;
    return 0;
}
