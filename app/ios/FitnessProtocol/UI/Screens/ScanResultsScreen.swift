import SwiftUI

public struct ScanResultsScreen: View {
    public let result: InferenceResult
    
    @State private var showCalibrationModal = false
    @State private var showCIModal = false
    @State private var showMethodModal = false
    
    public init(result: InferenceResult) {
        self.result = result
    }
    
    public var body: some View {
        ScrollView {
            VStack(spacing: 24) {
                // Top Section: BF% and CI
                VStack(spacing: 16) {
                    Text("Body Fat")
                        .font(FPTypography.h2)
                        .foregroundColor(Color.textSecondary)
                    
                    CIBandView(estimate: result.bfEstimate, ciLower: result.ciLower, ciUpper: result.ciUpper)
                    
                    HStack(spacing: 12) {
                        QCGradeBadge(grade: result.grade, size: 28)
                        
                        Text(result.method)
                            .font(FPTypography.small)
                            .padding(.horizontal, 12)
                            .padding(.vertical, 6)
                            .background(Color.surfaceDark)
                            .cornerRadius(16)
                            .overlay(
                                RoundedRectangle(cornerRadius: 16)
                                    .stroke(Color.border, lineWidth: 1)
                            )
                    }
                    
                    HStack {
                        Image(systemName: "scale.3d")
                            .font(.system(size: FPIcons.inlineIcon))
                        Text("Scale: \(result.scaleSource)")
                            .font(FPTypography.caption)
                    }
                    .foregroundColor(Color.textMuted)
                }
                .padding(.top, 24)
                
                // Body Composition Card
                VStack(spacing: 16) {
                    Text("Body Composition")
                        .font(FPTypography.h3)
                        .foregroundColor(Color.textPrimary)
                        .frame(maxWidth: .infinity, alignment: .leading)
                    
                    VStack(spacing: 12) {
                        compRow(title: "Fat Mass", value: "\(String(format: "%.1f", result.fatMassKg)) kg")
                        Divider().background(Color.border)
                        compRow(title: "Fat-Free Mass", value: "\(String(format: "%.1f", result.ffmKg)) kg")
                        Divider().background(Color.border)
                        compRow(title: "Waist", value: "\(String(format: "%.1f", result.waistCm)) cm")
                        Divider().background(Color.border)
                        compRow(title: "Hip", value: "\(String(format: "%.1f", result.hipCm)) cm")
                        Divider().background(Color.border)
                        compRow(title: "WHR", value: String(format: "%.2f", result.whr))
                    }
                }
                .padding()
                .background(Color.cardBackground)
                .cornerRadius(16)
                
                // Action Buttons
                VStack(spacing: 12) {
                    actionButton(title: "Calibrate with DXA", icon: "slider.horizontal.3") {
                        showCalibrationModal = true
                    }
                    
                    actionButton(title: "How CI Works", icon: "info.circle") {
                        showCIModal = true
                    }
                    
                    actionButton(title: "Measurement Method", icon: "cube.transparent") {
                        showMethodModal = true
                    }
                }
                
                // AI Coaching Section
                VStack(alignment: .leading, spacing: 12) {
                    HStack {
                        Image(systemName: "sparkles")
                            .foregroundColor(Color.primaryOrange)
                        Text("AI Coaching")
                            .font(FPTypography.h3)
                            .foregroundColor(Color.textPrimary)
                    }
                    
                    Text(result.coachingText)
                        .font(FPTypography.body)
                        .foregroundColor(Color.textSecondary)
                        .fixedSize(horizontal: false, vertical: true)
                }
                .padding()
                .frame(maxWidth: .infinity, alignment: .leading)
                .background(Color.surfaceDark)
                .cornerRadius(16)
                .overlay(
                    RoundedRectangle(cornerRadius: 16)
                        .stroke(Color.border, lineWidth: 1)
                )
            }
            .padding(.horizontal, 20)
            .padding(.bottom, 40)
        }
        .background(Color.amoledBlack.ignoresSafeArea())
        .sheet(isPresented: $showCalibrationModal) {
            DXACalibrationModal(currentAIEstimate: result.bfEstimate, currentGrade: result.grade, isScaleLocked: result.scaleSource != "None")
        }
        .alert(isPresented: $showCIModal) {
            Alert(title: Text("Confidence Intervals"), message: Text("The CI band shows the 90% confidence interval for your estimate. A narrower band means higher confidence, typically achieved with Grade A scans."), dismissButton: .default(Text("Got it")))
        }
        .sheet(isPresented: $showMethodModal) {
            // Placeholder for Method Modal
            NavigationView {
                ZStack {
                    Color.amoledBlack.ignoresSafeArea()
                    Text("2D vs 3D Method Explanation")
                        .foregroundColor(.white)
                }
                .navigationTitle("Measurement Method")
                .navigationBarTitleDisplayMode(.inline)
                .toolbar {
                    ToolbarItem(placement: .navigationBarTrailing) {
                        Button("Close") { showMethodModal = false }
                    }
                }
            }
        }
    }
    
    private func compRow(title: String, value: String) -> some View {
        HStack {
            Text(title)
                .font(FPTypography.body)
                .foregroundColor(Color.textSecondary)
            Spacer()
            Text(value)
                .font(FPTypography.body)
                .foregroundColor(Color.textPrimary)
        }
    }
    
    private func actionButton(title: String, icon: String, action: @escaping () -> Void) -> some View {
        Button(action: action) {
            HStack {
                Image(systemName: icon)
                    .font(.system(size: FPIcons.buttonIcon))
                Text(title)
                    .font(FPTypography.h3)
                Spacer()
                Image(systemName: "chevron.right")
                    .font(.system(size: FPIcons.inlineIcon))
                    .foregroundColor(Color.textMuted)
            }
            .foregroundColor(Color.textPrimary)
            .padding()
            .background(Color.cardBackground)
            .cornerRadius(12)
        }
    }
}

struct ScanResultsScreen_Previews: PreviewProvider {
    static var previews: some View {
        let mockResult = InferenceResult(
            bfEstimate: 14.5,
            ciLower: 13.2,
            ciUpper: 15.8,
            grade: .A,
            method: "3D",
            scaleSource: "LiDAR",
            fatMassKg: 11.2,
            ffmKg: 65.8,
            waistCm: 82.5,
            hipCm: 98.0,
            whr: 0.84,
            coachingText: "Your body fat is estimated at 14.5%. To continue leaning out, consider a slight caloric deficit of 200 kcal/day while maintaining protein intake."
        )
        
        ScanResultsScreen(result: mockResult)
    }
}
