import SwiftUI

public enum ScanState {
    case idle
    case capturing(view: String)
    case processing
    case results(InferenceResult)
}

public class BodyScanViewModel: ObservableObject {
    @Published public var state: ScanState = .idle
    @Published public var currentSummary: QCSummary
    @Published public var targetDistance: Double = 2.1
    @Published public var currentDistance: Double = 2.0
    @Published public var hasFailures: Bool = false
    
    @Published public var currentViewIndex: Int = 0
    @Published public var totalViews: Int = 4
    
    private var timer: Timer?
    private let viewsToCapture = ["Front", "Right Side", "Back", "Left Side"]
    
    public init() {
        self.totalViews = viewsToCapture.count
        self.currentSummary = QCSummary(grade: .A, meters: [
            MeterResult(name: "Framing", score: 100, status: .OK),
            MeterResult(name: "Lighting", score: 90, status: .OK),
            MeterResult(name: "Sharpness", score: 95, status: .OK),
            MeterResult(name: "Motion", score: 100, status: .OK),
            MeterResult(name: "Occlusion", score: 100, status: .OK),
            MeterResult(name: "Distance", score: 98, status: .OK),
            MeterResult(name: "Breath", score: 95, status: .OK)
        ])
    }
    
    public func startRealtimeUpdates() {
        timer = Timer.scheduledTimer(withTimeInterval: 0.5, repeats: true) { [weak self] _ in
            self?.simulateQCUpdate()
        }
    }
    
    public func stopRealtimeUpdates() {
        timer?.invalidate()
        timer = nil
    }
    
    private func simulateQCUpdate() {
        guard case .idle = state else { return }
        
        // Randomly fluctuate distance
        currentDistance = max(1.5, min(2.5, currentDistance + Double.random(in: -0.1...0.1)))
        
        // Randomly fail a meter occasionally for demonstration
        let shouldFail = Double.random(in: 0...1) > 0.8
        let newGrade: QCGrade = shouldFail ? .D : .A
        
        let newMeters = [
            MeterResult(name: "Framing", score: shouldFail ? 40 : 100, status: shouldFail ? .FAIL : .OK),
            MeterResult(name: "Lighting", score: 90, status: .OK),
            MeterResult(name: "Sharpness", score: 95, status: .OK),
            MeterResult(name: "Motion", score: 100, status: .OK),
            MeterResult(name: "Occlusion", score: 100, status: .OK),
            MeterResult(name: "Distance", score: abs(currentDistance - targetDistance) < 0.2 ? 100 : 60, status: abs(currentDistance - targetDistance) < 0.2 ? .OK : .WARN),
            MeterResult(name: "Breath", score: 95, status: .OK)
        ]
        
        withAnimation {
            self.currentSummary = QCSummary(grade: newGrade, meters: newMeters)
            self.hasFailures = newMeters.contains(where: { $0.status == .FAIL })
        }
    }
    
    public func initiateCapture() {
        stopRealtimeUpdates()
        captureNextView(index: 0)
    }
    
    private func captureNextView(index: Int) {
        currentViewIndex = index
        if index < viewsToCapture.count {
            withAnimation {
                state = .capturing(view: viewsToCapture[index])
            }
            // Simulate time taken to capture a view
            DispatchQueue.main.asyncAfter(deadline: .now() + 1.5) {
                self.captureNextView(index: index + 1)
            }
        } else {
            withAnimation {
                state = .processing
            }
            // Simulate processing time
            DispatchQueue.main.asyncAfter(deadline: .now() + 3.0) {
                let mockResult = InferenceResult(
                    bfEstimate: 14.5, ciLower: 13.2, ciUpper: 15.8,
                    grade: self.currentSummary.grade == .D ? .C : self.currentSummary.grade, // Force valid grade for demo
                    method: "3D", scaleSource: "LiDAR",
                    fatMassKg: 11.2, ffmKg: 65.8, waistCm: 82.5, hipCm: 98.0, whr: 0.84,
                    coachingText: "SCAN COMPLETE: Your Body Fat is 14.5% (Optimal). ACTION: To reach your 12% goal, prioritize 180g protein/day and increase NEAT by 2,000 steps. Your waist-to-hip ratio is excellent."
                )
                withAnimation {
                    self.state = .results(mockResult)
                }
            }
        }
    }
}

public struct BodyScanScreen: View {
    @StateObject private var viewModel = BodyScanViewModel()
    @State private var isPulsing = false
    
    public init() {}
    
    public var body: some View {
        ZStack {
            Color.amoledBlack.ignoresSafeArea()
            
            switch viewModel.state {
            case .idle:
                cameraView
                hudOverlay
                
            case .capturing(let viewName):
                cameraView
                hudOverlay // Keep HUD visible to show pulsing button
                capturingOverlay(viewName: viewName)
                
            case .processing:
                processingOverlay
                
            case .results(let result):
                ScanResultsScreen(result: result)
            }
        }
        .onAppear {
            viewModel.startRealtimeUpdates()
        }
        .onDisappear {
            viewModel.stopRealtimeUpdates()
        }
    }
    
    private var cameraView: some View {
        ZStack {
            // Mock Camera Preview
            Rectangle()
                .fill(Color.surfaceDark)
                .ignoresSafeArea()
            
            // Pose Guide Overlay
            Image(systemName: "figure.arms.open")
                .resizable()
                .scaledToFit()
                .frame(height: 400)
                .foregroundColor(Color.white.opacity(0.1))
        }
    }
    
    private var hudOverlay: some View {
        VStack {
            // Top Bar
            HStack {
                Text("Body Scan")
                    .font(FPTypography.h2)
                    .foregroundColor(Color.textPrimary)
                Spacer()
                QCGradeBadge(grade: viewModel.currentSummary.grade, size: 28)
            }
            .padding(.horizontal, 20)
            .padding(.top, 16)
            
            if viewModel.hasFailures {
                Text("Adjust position")
                    .font(FPTypography.body)
                    .foregroundColor(Color.amoledBlack)
                    .padding(.horizontal, 16)
                    .padding(.vertical, 8)
                    .background(Color.warningYellow)
                    .cornerRadius(16)
                    .padding(.top, 8)
                    .transition(.move(edge: .top).combined(with: .opacity))
            }
            
            Spacer()
            
            // Middle Section
            HStack(alignment: .bottom) {
                // Left Column: QC Meters
                QCMeterHUD(summary: viewModel.currentSummary, isCompact: false)
                    .padding(.leading, 16)
                
                Spacer()
                
                // Distance Guide
                VStack(spacing: 4) {
                    Text("Distance")
                        .font(FPTypography.tiny)
                        .foregroundColor(Color.textSecondary)
                    Text("\(viewModel.currentDistance, specifier: "%.1f")m")
                        .font(FPTypography.h3)
                        .foregroundColor(abs(viewModel.currentDistance - viewModel.targetDistance) < 0.2 ? Color.successGreen : Color.warningYellow)
                    Text("Target: \(viewModel.targetDistance, specifier: "%.1f")m")
                        .font(FPTypography.tiny)
                        .foregroundColor(Color.textMuted)
                }
                .padding(12)
                .background(Color.surfaceDark.opacity(0.8))
                .cornerRadius(12)
                .padding(.trailing, 16)
            }
            
            Spacer()
            
            // Bottom: Capture Button
            Button(action: {
                if case .idle = viewModel.state {
                    viewModel.initiateCapture()
                }
            }) {
                ZStack {
                    Circle()
                        .fill(viewModel.currentSummary.grade == .D ? LinearGradient(colors: [Color.surfaceDark], startPoint: .top, endPoint: .bottom) : Color.primaryGradient)
                        .frame(width: 64, height: 64)
                        .scaleEffect(isPulsing && isCapturing ? 1.1 : 1.0)
                        .overlay(
                            Circle()
                                .stroke(viewModel.currentSummary.grade == .D ? Color.textMuted : Color.clear, lineWidth: 2)
                        )
                    
                    Image(systemName: isCapturing ? "stop.fill" : "camera.fill")
                        .font(.system(size: 24, weight: .bold))
                        .foregroundColor(viewModel.currentSummary.grade == .D ? Color.textMuted : .white)
                }
            }
            .disabled(viewModel.currentSummary.grade == .D || isCapturing)
            .padding(.bottom, 32)
            .onAppear {
                if isCapturing {
                    withAnimation(.easeInOut(duration: 0.8).repeatForever(autoreverses: true)) {
                        isPulsing = true
                    }
                }
            }
            .onChange(of: viewModel.state) { newState in
                if case .capturing = newState {
                    withAnimation(.easeInOut(duration: 0.8).repeatForever(autoreverses: true)) {
                        isPulsing = true
                    }
                } else {
                    isPulsing = false
                }
            }
        }
    }
    
    private var isCapturing: Bool {
        if case .capturing = viewModel.state { return true }
        return false
    }
    
    private func capturingOverlay(viewName: String) -> some View {
        VStack {
            HStack {
                Text("View \(viewModel.currentViewIndex + 1) of \(viewModel.totalViews)")
                    .font(FPTypography.tiny)
                    .foregroundColor(.white.opacity(0.7))
                    .padding(.horizontal, 12)
                    .padding(.vertical, 6)
                    .background(Color.black.opacity(0.5))
                    .cornerRadius(20)
                Spacer()
            }
            .padding(.horizontal, 20)
            .padding(.top, 80)
            
            Spacer()
            
            VStack(spacing: 16) {
                Text(viewName.uppercased())
                    .font(.system(size: 48, weight: .black))
                    .foregroundColor(.white)
                    .tracking(4)
                
                Text("HOLD STEADY")
                    .font(FPTypography.body)
                    .foregroundColor(Color.primaryOrange)
                    .tracking(2)
            }
            .padding(40)
            .background(
                RadialGradient(colors: [Color.primaryOrange.opacity(0.2), Color.clear], center: .center, startRadius: 0, endRadius: 200)
            )
            
            Spacer()
            
            // Progress Bar
            GeometryReader { geo in
                ZStack(alignment: .leading) {
                    Rectangle()
                        .fill(Color.white.opacity(0.1))
                        .frame(height: 4)
                    
                    Rectangle()
                        .fill(Color.primaryOrange)
                        .frame(width: geo.size.width * CGFloat(Double(viewModel.currentViewIndex + 1) / Double(viewModel.totalViews)), height: 4)
                }
            }
            .frame(height: 4)
            .padding(.horizontal, 40)
            .padding(.bottom, 120)
        }
        .background(Color.black.opacity(0.3))
    }
    
    private var processingOverlay: some View {
        VStack(spacing: 24) {
            ProgressView()
                .progressViewStyle(CircularProgressViewStyle(tint: Color.primaryOrange))
                .scaleEffect(2.0)
            
            Text("Analyzing Body Composition...")
                .font(FPTypography.h2)
                .foregroundColor(Color.textPrimary)
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity)
        .background(Color.amoledBlack)
    }
}

struct BodyScanScreen_Previews: PreviewProvider {
    static var previews: some View {
        BodyScanScreen()
    }
}
