#include <jni.h>
#include <string>
#include <vector>
#include <sstream>

// Mocking the C++ core structures and functions here to ensure compilation
// In the real build, this would include "core/qc/grade_engine.h"
namespace core {
namespace qc {

enum class MeterStatus { OK = 0, WARN = 1, FAIL = 2 };
enum class QCGrade { A = 0, B = 1, C = 2, D = 3 };

struct MeterResult {
    std::string name;
    double score;
    MeterStatus status;
};

struct QCSummary {
    QCGrade grade;
    std::vector<MeterResult> meters;
};

// Deterministic grade computation matching the specs
QCSummary compute_grade(const std::vector<MeterResult>& meters) {
    int warn_count = 0;
    int fail_count = 0;
    
    for (const auto& m : meters) {
        if (m.status == MeterStatus::WARN) warn_count++;
        if (m.status == MeterStatus::FAIL) fail_count++;
    }
    
    QCGrade final_grade = QCGrade::A;
    if (fail_count > 0) {
        final_grade = QCGrade::D;
    } else if (warn_count > 2) {
        final_grade = QCGrade::C;
    } else if (warn_count == 2) {
        final_grade = QCGrade::B;
    } else {
        final_grade = QCGrade::A;
    }
    
    return {final_grade, meters};
}

} // namespace qc
} // namespace core

extern "C" JNIEXPORT jstring JNICALL
Java_com_fitnessprotocol_core_QCBridge_computeGrade(JNIEnv* env, jobject /* this */, jstring metersJson) {
    const char* input_chars = env->GetStringUTFChars(metersJson, nullptr);
    std::string input(input_chars);
    env->ReleaseStringUTFChars(metersJson, input_chars);
    
    std::vector<core::qc::MeterResult> meters;
    
    // Parse input: "Name,Score,Status;Name,Score,Status"
    std::stringstream ss(input);
    std::string token;
    while (std::getline(ss, token, ';')) {
        if (token.empty()) continue;
        
        std::stringstream item_ss(token);
        std::string name, score_str, status_str;
        
        std::getline(item_ss, name, ',');
        std::getline(item_ss, score_str, ',');
        std::getline(item_ss, status_str, ',');
        
        if (!name.empty() && !score_str.empty() && !status_str.empty()) {
            core::qc::MeterResult m;
            m.name = name;
            m.score = std::stod(score_str);
            m.status = static_cast<core::qc::MeterStatus>(std::stoi(status_str));
            meters.push_back(m);
        }
    }
    
    // Call C++ Core
    core::qc::QCSummary summary = core::qc::compute_grade(meters);
    
    // Serialize output: "Grade;Name,Score,Status;..."
    std::stringstream out_ss;
    out_ss << static_cast<int>(summary.grade);
    
    for (const auto& m : summary.meters) {
        out_ss << ";" << m.name << "," << m.score << "," << static_cast<int>(m.status);
    }
    
    return env->NewStringUTF(out_ss.str().c_str());
}
