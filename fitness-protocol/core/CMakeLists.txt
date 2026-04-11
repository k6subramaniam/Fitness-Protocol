cmake_minimum_required(VERSION 3.14)
project(fp_core CXX)

set(CMAKE_CXX_STANDARD 17)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_CXX_EXTENSIONS OFF)

# Optional OpenCV
find_package(OpenCV QUIET)
if(OpenCV_FOUND)
    add_compile_definitions(FP_USE_OPENCV)
endif()

# Source files
set(QC_SOURCES
    qc/framing_meter.cpp
    qc/lighting_meter.cpp
    qc/sharpness_meter.cpp
    qc/motion_meter.cpp
    qc/occlusion_meter.cpp
    qc/distance_meter.cpp
    qc/breath_meter.cpp
    qc/grade_engine.cpp
)

set(INFERENCE_SOURCES
    inference/chooser.cpp
    inference/ci_math.cpp
    inference/calibration.cpp
)

set(CV_SOURCES
    cv/silhouette_builder.cpp
    cv/anthropometrics.cpp
    cv/image_transforms.cpp
)

add_library(fp_core STATIC
    ${QC_SOURCES}
    ${INFERENCE_SOURCES}
    ${CV_SOURCES}
)

target_include_directories(fp_core PUBLIC ${CMAKE_CURRENT_SOURCE_DIR})

if(OpenCV_FOUND)
    target_link_libraries(fp_core PUBLIC ${OpenCV_LIBS})
    target_include_directories(fp_core PUBLIC ${OpenCV_INCLUDE_DIRS})
endif()

# Cross-compilation settings for iOS and Android are typically handled
# via toolchain files (e.g., ios.toolchain.cmake or android.toolchain.cmake)
# passed during the CMake configuration step.
