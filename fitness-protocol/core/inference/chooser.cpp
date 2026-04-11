#include "chooser.h"

namespace fp { namespace inference {

std::string choose_method(fp::qc::QCGrade grade, bool scale_locked, bool wants_regions) {
    if ((grade == fp::qc::QCGrade::A || grade == fp::qc::QCGrade::B) && scale_locked && wants_regions) {
        return "3D";
    }
    return "2D";
}

}} // namespace fp::inference
