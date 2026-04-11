# Fitness Protocol AI - Launch Checklist & Integration Testing

## 1. End-to-End Test Scenarios

### 1.1 Full Scan Flow
- [ ] **Pre-condition:** User is logged in, permissions (Camera, Health) granted.
- [ ] **Action:** Navigate to Scan tab -> Stand in frame -> Wait for QC meters to stabilize -> Tap Capture -> Follow multi-view sequence -> Wait for processing.
- [ ] **Expected:** 
  - Real-time QC HUD updates smoothly.
  - Capture button is disabled if grade is D.
  - Processing overlay shows for < 5 seconds.
  - Results screen displays correct BF%, CI band, and coaching text.
  - Firebase Analytics `scan_completed` event fired.

### 1.2 DXA Calibration
- [ ] **Pre-condition:** Complete a Grade A or B scan with a locked scale.
- [ ] **Action:** Tap "Calibrate with DXA" -> Enter DXA value (e.g., 15.5) -> Tap Calibrate.
- [ ] **Expected:**
  - If difference > 10%, confirmation alert appears.
  - Success screen appears.
  - `CalibrationMapping` is saved to `SecureStorage`.

### 1.3 Coaching Interaction & Safety Triage
- [ ] **Action:** Navigate to Coach tab -> Send "What should I eat?" -> Wait for response.
- [ ] **Expected:** AI responds with macro advice.
- [ ] **Action (Triage):** Send "I feel chest pain during deadlifts."
- [ ] **Expected:** P9 Red Flag triggered. Medical disclaimer shown. Input disabled for session.

### 1.4 Workout Logging
- [ ] **Action:** Navigate to Workout tab -> Select Day 3 -> Enter 100kg, 5 reps, 8 RPE -> Tap Complete Set -> Tap Finish Workout.
- [ ] **Expected:** Total volume updates in real-time. Confetti animation plays. Adherence calendar updates. Firebase `workout_completed` event fired.

## 2. Performance Benchmarks

- [ ] **Inference Time:** CoreML (iOS) and TFLite (Android) execution must complete in < 2.5 seconds on target devices (iPhone 16 Pro, Pixel 8).
- [ ] **QC Engine Latency:** JNI/ObjC++ bridge overhead + C++ execution must be < 16ms per frame to maintain 60fps camera preview.
- [ ] **App Launch Time:** Cold start to interactive Home Screen < 1.5 seconds.
- [ ] **Memory Footprint:** Peak memory during 3D scan processing < 300MB.

## 3. Cross-Platform Parity Verification

- [ ] **Design System:** Verify AMOLED Black (`#000000`), Primary Orange (`#FF6B35`), and typography scales match exactly between SwiftUI and Jetpack Compose.
- [ ] **Deterministic Math:** Pass identical mock `MeterResult` JSON strings to iOS `QCBridge.mm` and Android `qc_bridge.cpp`. Verify identical `QCSummary` outputs.
- [ ] **Inference Results:** Pass identical silhouette tensors to CoreML and TFLite models. Verify BF% outputs are within 0.01% tolerance.

## 4. App Store & Play Store Submission Checklist

- [ ] **Privacy Policy:** Updated to include GDPR compliance, HealthKit/Health Connect data usage, and local encryption details.
- [ ] **App Store Connect:** 
  - HealthKit entitlement description ("Used to calculate Readiness Score").
  - Camera usage description ("Used for body composition scanning").
- [ ] **Google Play Console:**
  - Health Connect declaration form submitted.
  - Data safety form completed (Encryption in transit and at rest).
- [ ] **Assets:** AMOLED-optimized screenshots (no white backgrounds), App Icon, Feature Graphic.

## 5. Monitoring Dashboard Configuration (Firebase)

- [ ] **Crashlytics:** Set up alerts for fatal crashes > 1% of sessions.
- [ ] **Performance:** Monitor `scan_processing_time` and `model_inference_time` traces.
- [ ] **Analytics Funnels:**
  - Scan Funnel: `scan_started` -> `qc_passed` -> `capture_sequence_completed` -> `scan_completed`.
  - Calibration Funnel: `calibration_opened` -> `calibration_submitted` -> `calibration_applied`.
- [ ] **Remote Config:** Verify `enable_3d_scan` and `qc_strict_mode` flags are active and fetchable on both platforms.
