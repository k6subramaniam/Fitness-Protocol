# Fitness Protocol AI — Architecture Design (Visual)

## 1. System Context Diagram (C4 Level 1)

This is the 30,000-foot view — what the system is and what it interacts with.

```mermaid
graph TB
    subgraph External Users
        U[👤 End User<br/>Smartphone]
    end

    subgraph Fitness Protocol AI Platform
        APP[📱 Fitness Protocol<br/>Mobile Application<br/>iOS / Android]
    end

    subgraph External Services
        GEMINI[🤖 Google Gemini API<br/>Primary AI Provider]
        OPENAI[🤖 OpenAI API<br/>Fallback AI Provider]
        FIREBASE[🔥 Firebase<br/>Analytics / Crash / Config]
        GMAPS[🗺️ Google Maps API<br/>Specialist Referrals]
        GSEARCH[🔍 Google Search API<br/>Research Updates]
    end

    subgraph Data Sources
        NHANES[📊 NHANES DXA Dataset<br/>CDC Public Data]
        DXAPARTNER[🏥 DXA Research Partner<br/>Golden Set Validation]
        UKBIO[🇬🇧 UK Biobank<br/>35K DXA+MRI Subjects]
    end

    U -->|Captures scans<br/>Logs workouts<br/>Tracks nutrition| APP
    APP -->|Coaching queries<br/>Plan generation| GEMINI
    APP -->|Failover queries| OPENAI
    APP -->|Telemetry<br/>Crash reports| FIREBASE
    APP -->|Location lookups| GMAPS
    APP -->|Research grounding| GSEARCH
    NHANES -.->|Distribution validation| APP
    DXAPARTNER -.->|Golden set calibration| APP
    UKBIO -.->|Cross-validation| APP

    style APP fill:#FF6B35,stroke:#fff,color:#fff
    style GEMINI fill:#4285F4,stroke:#fff,color:#fff
    style OPENAI fill:#10A37F,stroke:#fff,color:#fff
    style FIREBASE fill:#FFC107,stroke:#000,color:#000
```

---

## 2. Container Diagram (C4 Level 2) — Application Architecture

This shows the major containers (deployable units) and how they communicate.

```mermaid
graph TB
    subgraph Mobile Device
        subgraph Native UI Layer
            IOS_UI[SwiftUI<br/>iOS Native UI]
            AND_UI[Jetpack Compose<br/>Android Native UI]
        end

        subgraph Shared Core - C++ with Platform Bridges
            QC["/core/qc<br/>QC Meters Engine<br/>7 Meters + Grade Mapping"]
            CV["/core/cv<br/>Computer Vision<br/>Silhouette + Anthropometrics"]
            INF["/core/inference<br/>Method Chooser<br/>CI Math + Ensembling"]
        end

        subgraph On-Device ML
            COREML["Core ML<br/>BodyCompositionNet<br/>FP16 · ANE/Metal<br/>(iOS)"]
            TFLITE["TFLite<br/>BodyCompositionNet<br/>FP16 GPU · XNNPack<br/>(Android)"]
        end

        subgraph Platform Services
            CAM["Camera Service<br/>AVFoundation / CameraX"]
            AR["AR Service<br/>ARKit / ARCore<br/>LiDAR · Depth"]
            HEALTH["Health Service<br/>HealthKit / Health Connect<br/>Sleep · HRV · RHR"]
        end

        subgraph Local Storage
            SECURE["Secure Storage<br/>Keychain / EncryptedPrefs<br/>API Keys · Tokens"]
            ENCRYPT["Encrypted DB<br/>AES-256<br/>Profiles · Scan History"]
            CACHE["Model Cache<br/>ML Models<br/>Silhouettes · Embeddings"]
        end
    end

    subgraph Cloud Services
        AI_ROUTER["AI Service Router<br/>Provider Failover<br/>Gemini ↔ OpenAI"]
        FIREBASE_SVC["Firebase Suite<br/>Analytics · Crashlytics<br/>Performance · RemoteConfig"]
    end

    IOS_UI --> QC
    AND_UI --> QC
    IOS_UI --> CV
    AND_UI --> CV
    QC --> INF
    CV --> INF
    INF --> COREML
    INF --> TFLITE
    CAM --> QC
    AR --> QC
    HEALTH --> INF
    INF --> AI_ROUTER
    IOS_UI --> FIREBASE_SVC
    AND_UI --> FIREBASE_SVC
    INF --> ENCRYPT
    INF --> CACHE

    style QC fill:#FF6B35,stroke:#fff,color:#fff
    style CV fill:#FF6B35,stroke:#fff,color:#fff
    style INF fill:#FF6B35,stroke:#fff,color:#fff
    style COREML fill:#0A84FF,stroke:#fff,color:#fff
    style TFLITE fill:#34A853,stroke:#fff,color:#fff
```

---

## 3. Body Composition Scan Pipeline — Sequence Diagram

This is the critical path — from the moment the user taps "Scan" to seeing their result.

```mermaid
sequenceDiagram
    participant U as User
    participant UI as Native UI
    participant CAM as Camera Service
    participant AR as AR/Depth Service
    participant QC as /core/qc
    participant CV as /core/cv
    participant CHO as /core/inference<br/>Chooser
    participant ML as On-Device ML<br/>CoreML/TFLite
    participant AI as AI Service Router<br/>Gemini → OpenAI

    U->>UI: Tap "Start Scan"
    UI->>CAM: Initialize camera stream
    UI->>AR: Initialize depth session

    loop Real-time QC (every 500ms)
        CAM->>QC: Current frame
        AR->>QC: Distance + depth data
        QC->>QC: Compute 7 meters<br/>Lighting · Sharpness · Motion<br/>Framing · Occlusion · Distance · Breath
        QC->>UI: Meter scores + Grade
        Note over UI: HUD displays meters<br/>Capture blocked if any FAIL >0.5s
    end

    U->>UI: Tap "Capture" (enabled when Grade ≥ C)
    UI->>CAM: Capture multi-view sequence<br/>(4 views or orbit)

    CAM->>QC: Final QC assessment
    QC->>QC: Determine final Grade (A/B/C/D)

    alt Grade = D
        QC->>UI: Route to QC Fail Screen<br/>Show specific remediation
    else Grade = A, B, or C
        QC->>CV: Pass validated frames
        CV->>CV: Person segmentation<br/>Silhouette normalization<br/>Pose alignment + scale
        CV->>CV: Width profile extraction<br/>Anthropometric measurement<br/>(waist · hip · neck · WHR · WHtR)
        CV->>CHO: Silhouette stack + features

        CHO->>CHO: choose_method(grade, scale_locked, wants_regions)
        alt Method = "2D"
            CHO->>ML: Silhouette input (4×1×256)<br/>+ anthropometric features (3)
            ML->>ML: Forward pass<br/>μ (BF%) + σ (uncertainty)
            ML->>CHO: BfOutput{bf, sigma}
        else Method = "3D" (v2, feature flag)
            CHO->>ML: Multi-view mesh input
            ML->>CHO: Regional outputs
        end

        CHO->>CHO: ci90_from_sigma(σ, grade)<br/>half_width = 1.645 × σ × grade_factor
        
        alt DXA calibration exists
            CHO->>CHO: Apply offset<br/>calibrated = raw + (DXA − AI)
        end

        CHO->>UI: InferenceResult<br/>{bf%, ci90, fat_mass_kg, ffm_kg,<br/>anthro, method, qc_grade}
        UI->>U: Display Scan Details Screen<br/>BF% + CI band + QC badge +<br/>Method chip + Scale source

        UI->>AI: generateCoachingResponse(context)
        AI->>AI: Select ONE lever<br/>(Capture/Training/Diet/Recovery)
        AI->>UI: Coaching response
        UI->>U: Display coaching advice
    end
```

---

## 4. QC Meter System — Component Diagram

The seven meters that gate scan quality, implemented identically across platforms.

```mermaid
graph LR
    subgraph "Input Signals"
        RGB[RGB Frames]
        MASK[Person Mask]
        POSE[Pose Landmarks]
        DEPTH[Depth Map<br/>LiDAR/ARCore/Marker]
        FLOW[Optical Flow]
    end

    subgraph "/core/qc — C++ Shared Implementation"
        FRAME[Framing Meter<br/>─────────────<br/>head + feet visible<br/>hands clear of torso<br/>OK≥98% · WARN 95-98%<br/>FAIL<95%]
        
        LIGHT[Lighting Meter<br/>─────────────<br/>U = min_luma/mean_luma<br/>OK U≥0.55 & mean∈0.35-0.75<br/>score = clamp01·U-0.45·/0.15·×100]
        
        SHARP[Sharpness Meter<br/>─────────────<br/>var·Laplacian·gray·rgb⊙mask··<br/>Device-calibrated threshold T<br/>OK≥T · WARN≥0.9T · FAIL<0.9T]
        
        MOTION[Motion Meter<br/>─────────────<br/>median optical-flow magnitude<br/>OK≤t1 · WARN t1-t2 · FAIL>t2<br/>t1≈0.03px/frame · t2≈0.06]
        
        OCCL[Occlusion Meter<br/>─────────────<br/>hull_gap = convex_hull - mask<br/>OK≤1.5% · WARN 1.5-3%<br/>FAIL>3%]
        
        DIST[Distance/Scale Meter<br/>─────────────<br/>LiDAR → ARCore → AprilTag<br/>OK 2.10m±0.15 & σd≤2%<br/>WARN ±0.25 or σd 2-4%]
        
        BREATH[Breath Meter<br/>─────────────<br/>chest/abdomen excursion<br/>OK≤3mm · WARN 3-6mm<br/>FAIL>6mm]
    end

    subgraph "Grade Mapping"
        GRADE[Grade Engine<br/>─────────────<br/>A = all OK or 1 WARN<br/>B = ≤2 WARN<br/>C = >2 WARN · no FAIL<br/>D = any FAIL]
    end

    subgraph "CI Factor"
        CI[CI90 Multiplier<br/>─────────────<br/>A = ×1.00 · ±1.0%<br/>B = ×1.20 · ±1.4%<br/>C = ×1.40 · ±2.4%<br/>D = No estimate]
    end

    RGB --> FRAME
    RGB --> LIGHT
    RGB --> SHARP
    MASK --> FRAME
    MASK --> LIGHT
    MASK --> OCCL
    POSE --> FRAME
    POSE --> BREATH
    DEPTH --> DIST
    FLOW --> MOTION
    FLOW --> BREATH

    FRAME --> GRADE
    LIGHT --> GRADE
    SHARP --> GRADE
    MOTION --> GRADE
    OCCL --> GRADE
    DIST --> GRADE
    BREATH --> GRADE
    GRADE --> CI

    style GRADE fill:#FF6B35,stroke:#fff,color:#fff
    style CI fill:#4CAF50,stroke:#fff,color:#fff
```

---

## 5. ML Training & Validation Pipeline

```mermaid
graph TB
    subgraph "Data Sources"
        SYNTH["Synthetic Generator<br/>Appendix F<br/>Parametric silhouettes<br/>n=500+ · BF% 5-45%"]
        NHANES_D["NHANES DXA<br/>40,000+ scans<br/>BF% · BMC · Lean · Fat<br/>by region · age · sex · ethnicity"]
        KAGGLE["Kaggle Image Dataset<br/>13,000+ photos<br/>1,000+ subjects<br/>Front + Side poses"]
        GOLDEN["Golden Set<br/>Research Partner DXA<br/>n≥300 · Paired<br/>DXA + Smartphone capture"]
    end

    subgraph "Training Pipeline — /ml/training"
        PREP["Data Preparation<br/>─────────────<br/>Stratify: sex · BMI · device · skin tone<br/>Reject BF% outside 2-70<br/>Enforce ≤72h DXA-scan lag<br/>Exclude D-grade scans"]
        TRAIN["Model Training<br/>─────────────<br/>TinySilhouetteNet<br/>MobileViT backbone · 224-320px<br/>Huber loss δ=1.0 + L2 circs<br/>AdamW · cosine LR · EMA<br/>Epochs 100-150 · Seed fixed"]
        ENS["Ensembling<br/>─────────────<br/>K=3-5 models<br/>σ_model from ensemble variance<br/>+ MC-Dropout head<br/>Isotonic calibration on hold-out"]
    end

    subgraph "Export Pipeline — /ml/export"
        COREML_E["Core ML Export<br/>coremltools · FP16<br/>Fixed shapes: 4×1×256<br/>ANE/Metal compute"]
        TFLITE_E["TFLite Export<br/>PyTorch→ONNX→TF<br/>FP16 GPU + INT8 CPU<br/>model.json metadata"]
        PARITY["Parity Tests<br/>Same inputs → Δ BF%<br/>≤ 0.1 %-pt"]
    end

    subgraph "Evaluation Harness — /ml/eval"
        HARNESS["CLI Harness<br/>─────────────<br/>Input: CSV · subject_id..duplicate_group·<br/>Output: report.md · scatter.png<br/>ba.png · summary.json"]
        GATES["Acceptance Gates<br/>─────────────<br/>CCC ≥ 0.96 overall · ≥0.94 per stratum<br/>MAE ≤ 3.0% · |Bias| ≤ 1.0%<br/>LOA within ±6% · Prop. bias p≥0.05<br/>TEM ≤ 1.0% · LSC ≤ 2.8×TEM"]
    end

    subgraph "CI/CD Integration"
        CI_JOB["GitHub Actions<br/>─────────────<br/>1. Train → Export<br/>2. Run harness on golden set<br/>3. FAIL build if gates missed<br/>4. Upload artifacts<br/>5. Alert if CI90 widens vs baseline"]
    end

    SYNTH --> PREP
    NHANES_D --> PREP
    KAGGLE --> PREP
    GOLDEN --> PREP
    PREP --> TRAIN
    TRAIN --> ENS
    ENS --> COREML_E
    ENS --> TFLITE_E
    COREML_E --> PARITY
    TFLITE_E --> PARITY
    PARITY --> HARNESS
    GOLDEN --> HARNESS
    HARNESS --> GATES
    GATES --> CI_JOB

    style GATES fill:#F44336,stroke:#fff,color:#fff
    style GOLDEN fill:#FF6B35,stroke:#fff,color:#fff
    style CI_JOB fill:#2196F3,stroke:#fff,color:#fff
```

---

## 6. AI Service Layer — Provider Routing & Failover

```mermaid
graph TB
    subgraph "Application Layer"
        COACH["AI Coach Interface<br/>Dr. Marcus Chen Persona"]
        BODY["Body Analysis<br/>analyzeBodyComposition"]
        QCAI["QC Guidance<br/>validateScanQuality"]
    end

    subgraph "AI Service Façade"
        ROUTER["AI Service Router<br/>─────────────<br/>Single façade exposing:<br/>• analyzeBodyComposition<br/>• generateCoachingResponse<br/>• validateScanQuality<br/>─────────────<br/>Cost/latency-aware selection<br/>per user tier + network"]
    end

    subgraph "Primary Provider"
        GEMINI["Gemini 2.5 Flash<br/>─────────────<br/>Low latency · Cost effective<br/>response_mime_type: JSON<br/>temperature: 0.1 · topP: 0.8"]
    end

    subgraph "Fallback Provider"
        OPENAI_F["GPT-4o<br/>─────────────<br/>Automatic failover<br/>if primary errors<br/>Silent switch · Log only"]
    end

    subgraph "Prompt Templates"
        P1["P1: Body Analysis JSON"]
        P2["P2: Coaching Reply<br/>One-Lever Rule"]
        P3["P3: QC Guidance"]
        P4["P4: DXA Calibration Gate"]
        P8["P8: Consent Disclaimer"]
        P9["P9: Red-Flag Triage<br/>Stop-Advice Gate"]
    end

    subgraph "Safety Layer"
        NSFW["A24: NSFW/Abuse Guard<br/>On-device classifier"]
        OOD["A15: OOD Detector<br/>Energy-based score"]
        REDFLAG["P9: Red-Flag Triage<br/>Chest pain · Syncope<br/>Injury · Eating disorder<br/>Pregnancy · Edema"]
    end

    COACH --> ROUTER
    BODY --> ROUTER
    QCAI --> ROUTER
    ROUTER -->|Primary| GEMINI
    ROUTER -->|Auto-failover| OPENAI_F
    ROUTER --> P1
    ROUTER --> P2
    ROUTER --> P3
    NSFW --> ROUTER
    OOD --> ROUTER
    REDFLAG --> ROUTER

    style ROUTER fill:#FF6B35,stroke:#fff,color:#fff
    style GEMINI fill:#4285F4,stroke:#fff,color:#fff
    style OPENAI_F fill:#10A37F,stroke:#fff,color:#fff
    style REDFLAG fill:#F44336,stroke:#fff,color:#fff
```

---

## 7. Data Flow Architecture — End to End

```mermaid
graph LR
    subgraph "Capture Layer"
        A1["📷 Camera<br/>AVFoundation/CameraX"]
        A2["📐 AR Depth<br/>ARKit/ARCore"]
        A3["🏷️ AprilTag<br/>Fallback Scale"]
    end

    subgraph "Processing Layer — /core (C++)"
        B1["QC Engine<br/>7 Meters → Grade"]
        B2["Silhouette Builder<br/>Segmentation → Normalize<br/>→ Width Profiles"]
        B3["Anthropometrics<br/>Waist · Hip · Neck<br/>WHR · WHtR"]
    end

    subgraph "Inference Layer"
        C1["Method Chooser<br/>2D vs 3D vs Navy"]
        C2["ML Model<br/>CoreML / TFLite<br/>μ + σ → CI90"]
        C3["DXA Calibration<br/>Offset Application"]
    end

    subgraph "Coaching Layer"
        D1["AI Router<br/>Gemini ↔ OpenAI"]
        D2["Bandit Selector<br/>Thompson Sampling<br/>Lever: C/T/D/R"]
        D3["Micro-Cycle Engine<br/>2-6 week guardrails"]
    end

    subgraph "Presentation Layer"
        E1["Scan Details<br/>BF% + CI + QC + Method"]
        E2["Progress Charts<br/>Trends + Noise Bands"]
        E3["Coach Chat<br/>One-Lever Advice"]
        E4["Training Log<br/>Session Volume + Adherence"]
        E5["Nutrition Tracker<br/>Macros + Targets"]
    end

    subgraph "Storage Layer"
        F1["Encrypted DB<br/>Profiles · History"]
        F2["Secure Storage<br/>API Keys · Tokens"]
        F3["Model Cache<br/>ML Models"]
    end

    subgraph "Telemetry Layer"
        G1["Firebase Analytics"]
        G2["Crashlytics"]
        G3["Performance Monitoring"]
        G4["Drift Monitor A21"]
    end

    A1 --> B1
    A2 --> B1
    A3 --> B1
    B1 --> B2
    B2 --> B3
    B3 --> C1
    C1 --> C2
    C2 --> C3
    C3 --> D1
    C3 --> E1
    D1 --> D2
    D2 --> D3
    D3 --> E3
    C3 --> E2
    E1 --> F1
    E4 --> F1
    E5 --> F1
    E1 --> G1
    C2 --> G3
    C2 --> G4

    style B1 fill:#FF6B35,stroke:#fff,color:#fff
    style C2 fill:#0A84FF,stroke:#fff,color:#fff
    style D1 fill:#4285F4,stroke:#fff,color:#fff
```

---

## 8. Deployment Architecture — CI/CD Pipeline

```mermaid
graph TB
    subgraph "Source Control"
        GH["GitHub Repository<br/>Branch Protection<br/>2 approving reviews required"]
    end

    subgraph "CI Pipeline — GitHub Actions"
        LINT["Lint & Format<br/>ESLint · Prettier · TypeScript"]
        SEC["Security Scan<br/>Trivy · OWASP · TruffleHog · CodeQL"]
        ML_VAL["ML Model Validation<br/>─────────────<br/>CCC ≥ 0.96<br/>MAE ≤ 3.0%<br/>|Bias| ≤ 1.0%<br/>Prop. bias p ≥ 0.05"]
        TEST["Test Matrix<br/>Unit · Integration · E2E"]
        BUILD_IOS["iOS Build<br/>Xcode 15 · Archive · IPA"]
        BUILD_AND["Android Build<br/>Gradle · APK · AAB"]
    end

    subgraph "Quality Gates"
        QG["Quality Gate Check<br/>─────────────<br/>✓ Coverage > 80%<br/>✓ No critical vulns<br/>✓ ML gates passed<br/>✓ Both builds green<br/>✓ All tests green"]
    end

    subgraph "Environments"
        DEV["Development<br/>Auto-deploy on feature branch<br/>Synthetic data · Debug mode"]
        STAGE["Staging<br/>Auto-deploy on release branch<br/>Production-like data · QA team"]
        PROD["Production<br/>Manual approval required<br/>Gradual rollout 25→50→100%<br/>─────────────<br/>Approvers:<br/>• kumar-pm<br/>• lead-developer<br/>• ml-team-lead<br/>• security-lead"]
    end

    subgraph "Distribution"
        TF["TestFlight<br/>iOS Beta"]
        GP_INT["Google Play<br/>Internal Track"]
        APPSTORE["App Store Connect<br/>Production"]
        GP_PROD["Google Play<br/>Production"]
    end

    subgraph "Monitoring"
        DD["Datadog<br/>Custom Metrics<br/>scan.accuracy<br/>scan.processing_time<br/>qc.grade_distribution"]
        ALERT["Alerts<br/>─────────────<br/>P0: Accuracy < 0.94<br/>P1: D-grade > 10%<br/>P1: Error rate > 5%<br/>P2: Processing > 10s"]
        ROLLBACK["Auto-Rollback<br/>Trigger on P0/P1"]
    end

    GH --> LINT
    GH --> SEC
    GH --> ML_VAL
    GH --> TEST
    LINT --> BUILD_IOS
    LINT --> BUILD_AND
    SEC --> BUILD_IOS
    SEC --> BUILD_AND
    ML_VAL --> QG
    TEST --> QG
    BUILD_IOS --> QG
    BUILD_AND --> QG
    QG --> DEV
    QG --> STAGE
    STAGE --> PROD
    DEV --> TF
    DEV --> GP_INT
    PROD --> APPSTORE
    PROD --> GP_PROD
    PROD --> DD
    DD --> ALERT
    ALERT --> ROLLBACK

    style PROD fill:#FF6B35,stroke:#fff,color:#fff
    style ML_VAL fill:#F44336,stroke:#fff,color:#fff
    style QG fill:#4CAF50,stroke:#fff,color:#fff
    style ROLLBACK fill:#F44336,stroke:#fff,color:#fff
```

---

## 9. Monorepo Structure — Codebase Architecture

```mermaid
graph TB
    subgraph "/ — Monorepo Root"
        subgraph "/app"
            IOS["/ios<br/>Swift/SwiftUI<br/>AVFoundation + Vision + ARKit"]
            ANDROID["/android<br/>Kotlin/Compose<br/>CameraX + ML Kit + ARCore"]
        end

        subgraph "/core — Shared C++ (Platform Bridges)"
            SCHEMAS["/schemas<br/>JSON/Proto<br/>ScanSession · FrameRecord<br/>InferenceResult"]
            CV_CORE["/cv<br/>Silhouette postproc<br/>QC meters · Geometry<br/>JNI + Swift bridges"]
            INFERENCE["/inference<br/>Method chooser<br/>Ensembling · CI math"]
            QC_CORE["/qc<br/>Meter calculators<br/>Grade mapping<br/>Identical on both OSes"]
        end

        subgraph "/ml"
            TRAINING["/training<br/>PyTorch · train_v1_2d.py<br/>Augs · Ensembling · Seeds"]
            EXPORT["/export<br/>to_coreml.py · to_tflite.py<br/>FP16 · INT8 · Metadata"]
            EVAL["/eval<br/>CLI Harness<br/>Golden set · report.md<br/>summary.json · plots"]
        end

        subgraph "/docs"
            MODEL_CARD["/model_card.md"]
            DXA_PROTO["/dxa_protocol.md"]
            CAPTURE["/capture_contract.md"]
            API_DOCS["/api/"]
        end

        subgraph "/scripts"
            SETUP["/setup"]
            BUILD["/build"]
            DEPLOY["/deploy"]
        end

        subgraph "/config"
            DEV_CFG["/development"]
            STAGE_CFG["/staging"]
            PROD_CFG["/production"]
        end
    end

    IOS --> QC_CORE
    IOS --> CV_CORE
    IOS --> INFERENCE
    ANDROID --> QC_CORE
    ANDROID --> CV_CORE
    ANDROID --> INFERENCE
    QC_CORE --> SCHEMAS
    CV_CORE --> SCHEMAS
    INFERENCE --> SCHEMAS
    TRAINING --> EXPORT
    EXPORT --> EVAL

    style QC_CORE fill:#FF6B35,stroke:#fff,color:#fff
    style CV_CORE fill:#FF6B35,stroke:#fff,color:#fff
    style INFERENCE fill:#FF6B35,stroke:#fff,color:#fff
```

---

## 10. Screen Flow — User Journey Map

```mermaid
graph TD
    START((App Launch)) --> ONBOARD[Onboarding Flow<br/>Profile Setup<br/>Age · Sex · Height · Weight<br/>Goals · Injury History]
    
    ONBOARD --> CONSENT[Wellness Disclaimer<br/>P8: Not a medical device<br/>18+ · Consent to image processing]
    
    CONSENT --> HOME[Home Dashboard<br/>─────────────<br/>Readiness HUD 0-100<br/>Today's Workout<br/>Macro Summary<br/>Last Scan Summary<br/>AI Coach Quick Access]

    HOME --> SCAN[Body Scan Flow]
    HOME --> WORKOUT[Training Engine]
    HOME --> NUTRITION[Nutrition Tracker]
    HOME --> COACH[AI Coach Chat]
    HOME --> PROGRESS[Progress Charts]
    HOME --> SETTINGS[Settings]

    subgraph "Body Scan Flow"
        SCAN --> QC_HUD[QC HUD Screen<br/>─────────────<br/>7 Live Meters<br/>Grade Badge · Distance Guide<br/>Pose Overlay · Capture Gate]
        
        QC_HUD -->|Grade D| QC_FAIL[QC Fail Screen<br/>Specific Fixes<br/>Retry]
        QC_FAIL --> QC_HUD
        
        QC_HUD -->|Grade A/B/C| CAPTURE_SEQ[Multi-View Capture<br/>Front → Side → Back → Side<br/>or Orbit Video]
        
        CAPTURE_SEQ --> ANALYZING[Analyzing Screen<br/>< 5 seconds<br/>Progress indicator]
        
        ANALYZING --> RESULTS[Scan Details Screen<br/>─────────────<br/>BF% with CI band<br/>QC Grade badge<br/>Method chip 2D/3D<br/>Scale source<br/>Fat mass · FFM<br/>Circumferences]
        
        RESULTS --> HOW_CI[Modal: How CI Works]
        RESULTS --> HOW_METHOD[Modal: Measurement Method]
        RESULTS --> DXA_CAL[DXA Calibration Import<br/>Enter DXA value<br/>Confirm if |diff|>10pp]
        RESULTS --> COACHING[AI Coaching Response<br/>One-Lever Advice]
    end

    subgraph "Training Engine"
        WORKOUT --> WEEKLY[Weekly Program View<br/>5-Day Split<br/>Push/Pull/Legs/Upper/Full]
        WEEKLY --> SESSION[Session Logger<br/>─────────────<br/>Exercise list<br/>Sets × Reps × Weight<br/>Auto-volume calc<br/>Rest timer]
        SESSION --> COMPLETE[Session Complete<br/>Summary + Celebration]
        WEEKLY --> CALENDAR[28-Day Adherence<br/>ISO 8601 Calendar]
    end

    subgraph "Progress"
        PROGRESS --> TRENDS[Trends Chart<br/>BF% over time<br/>Median CI as noise band<br/>QC badge toggle]
        PROGRESS --> COMPARE[Scan Comparison<br/>Side-by-side]
    end

    style HOME fill:#FF6B35,stroke:#fff,color:#fff
    style RESULTS fill:#4CAF50,stroke:#fff,color:#fff
    style QC_HUD fill:#2196F3,stroke:#fff,color:#fff
```
