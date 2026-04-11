const fs = require('fs');
const path = require('path');

const files = [
  'fitness-protocol/core/qc/framing_meter.h',
  'fitness-protocol/core/qc/framing_meter.cpp',
  'fitness-protocol/core/qc/lighting_meter.h',
  'fitness-protocol/core/qc/lighting_meter.cpp',
  'fitness-protocol/core/qc/sharpness_meter.h',
  'fitness-protocol/core/qc/sharpness_meter.cpp',
  'fitness-protocol/core/qc/motion_meter.h',
  'fitness-protocol/core/qc/motion_meter.cpp',
  'fitness-protocol/core/qc/occlusion_meter.h',
  'fitness-protocol/core/qc/occlusion_meter.cpp',
  'fitness-protocol/core/qc/distance_meter.h',
  'fitness-protocol/core/qc/distance_meter.cpp',
  'fitness-protocol/core/qc/breath_meter.h',
  'fitness-protocol/core/qc/breath_meter.cpp',
  'fitness-protocol/core/qc/grade_engine.h',
  'fitness-protocol/core/qc/grade_engine.cpp',
  'fitness-protocol/core/inference/chooser.h',
  'fitness-protocol/core/inference/chooser.cpp',
  'fitness-protocol/core/inference/ci_math.h',
  'fitness-protocol/core/inference/ci_math.cpp',
  'fitness-protocol/core/inference/calibration.h',
  'fitness-protocol/core/inference/calibration.cpp',
  'fitness-protocol/core/cv/silhouette_builder.h',
  'fitness-protocol/core/cv/silhouette_builder.cpp',
  'fitness-protocol/core/cv/anthropometrics.h',
  'fitness-protocol/core/cv/anthropometrics.cpp',
  'fitness-protocol/core/cv/image_transforms.h',
  'fitness-protocol/core/cv/image_transforms.cpp',
  'fitness-protocol/core/bridges/swift/CoreBridge.swift',
  'fitness-protocol/core/bridges/jni/core_jni.cpp',
  'fitness-protocol/ml/training/train_v1_2d.py',
  'fitness-protocol/ml/training/dataset.py',
  'fitness-protocol/ml/training/augmentations.py',
  'fitness-protocol/ml/training/losses.py',
  'fitness-protocol/ml/training/config/training_2d.yaml',
  'fitness-protocol/ml/export/to_coreml.py',
  'fitness-protocol/ml/export/to_tflite.py',
  'fitness-protocol/ml/eval/harness.py',
  'fitness-protocol/ml/eval/metrics.py',
  'fitness-protocol/ml/data/synthetic/generate.py',
  'fitness-protocol/docs/architecture/README.md',
  'fitness-protocol/docs/model_card.md',
  'fitness-protocol/docs/capture_contract.md',
  'fitness-protocol/docs/dxa_protocol.md',
  'fitness-protocol/README.md'
];

files.forEach(f => {
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, '// Placeholder\n');
});
console.log('Placeholders created');
