import SwiftUI

struct OnboardingScreen: View {
    @State private var currentStep = 0
    @State private var primaryGoal = "Hypertrophy"
    @State private var targetWeight = ""
    @State private var activityLevel = "Moderate"
    
    let goals = ["Hypertrophy", "Leaning Out", "Maintenance", "Strength"]
    let activityLevels = ["Sedentary", "Light", "Moderate", "Active", "Athlete"]
    
    var body: some View {
        ZStack {
            Color(hex: "#000000").edgesIgnoringSafeArea(.all)
            
            VStack(spacing: 24) {
                // Progress Bar
                HStack(spacing: 8) {
                    ForEach(0..<3) { index in
                        Rectangle()
                            .fill(index <= currentStep ? Color(hex: "#FF6B35") : Color(hex: "#1A1A1A"))
                            .frame(height: 4)
                            .cornerRadius(2)
                    }
                }
                .padding(.top, 20)
                .padding(.horizontal, 16)
                
                ScrollView {
                    VStack(spacing: 32) {
                        if currentStep == 0 {
                            welcomeStep
                        } else if currentStep == 1 {
                            goalSettingStep
                        } else if currentStep == 2 {
                            dxaCalibrationStep
                        }
                    }
                    .padding(24)
                }
                
                Spacer()
                
                // Bottom Action
                Button(action: {
                    if currentStep < 2 {
                        withAnimation { currentStep += 1 }
                    } else {
                        completeOnboarding()
                    }
                }) {
                    Text(currentStep == 2 ? "Get Started" : "Continue")
                        .font(.system(size: 16, weight: .semibold))
                        .foregroundColor(.white)
                        .frame(maxWidth: .infinity)
                        .padding()
                        .background(
                            LinearGradient(colors: [Color(hex: "#FF6B35"), Color(hex: "#FF8C5A")], startPoint: .leading, endPoint: .trailing)
                        )
                        .cornerRadius(12)
                }
                .padding(.horizontal, 24)
                .padding(.bottom, 32)
            }
        }
    }
    
    private var welcomeStep: some View {
        VStack(alignment: .leading, spacing: 16) {
            Image(systemName: "waveform.path.ecg")
                .font(.system(size: 64))
                .foregroundColor(Color(hex: "#FF6B35"))
                .padding(.bottom, 16)
            
            Text("Welcome to\nFitness Protocol")
                .font(.system(size: 32, weight: .bold))
                .foregroundColor(.white)
            
            Text("Your AI-driven coaching and body composition tracking system. Let's personalize your experience.")
                .font(.system(size: 16))
                .foregroundColor(Color(hex: "#888888"))
                .lineSpacing(4)
        }
        .frame(maxWidth: .infinity, alignment: .leading)
    }
    
    private var goalSettingStep: some View {
        VStack(alignment: .leading, spacing: 24) {
            Text("Personalize Your Plan")
                .font(.system(size: 28, weight: .bold))
                .foregroundColor(.white)
            
            VStack(alignment: .leading, spacing: 12) {
                Text("Primary Goal")
                    .font(.system(size: 14, weight: .medium))
                    .foregroundColor(Color(hex: "#888888"))
                
                ForEach(goals, id: \.self) { goal in
                    Button(action: { primaryGoal = goal }) {
                        HStack {
                            Text(goal)
                                .foregroundColor(primaryGoal == goal ? Color(hex: "#FF6B35") : .white)
                            Spacer()
                            if primaryGoal == goal {
                                Image(systemName: "checkmark.circle.fill")
                                    .foregroundColor(Color(hex: "#FF6B35"))
                            }
                        }
                        .padding()
                        .background(Color(hex: "#111111"))
                        .cornerRadius(12)
                        .overlay(
                            RoundedRectangle(cornerRadius: 12)
                                .stroke(primaryGoal == goal ? Color(hex: "#FF6B35") : Color(hex: "#1A1A1A"), lineWidth: 1)
                        )
                    }
                }
            }
            
            VStack(alignment: .leading, spacing: 12) {
                Text("Target Weight (kg)")
                    .font(.system(size: 14, weight: .medium))
                    .foregroundColor(Color(hex: "#888888"))
                
                TextField("e.g. 75", text: $targetWeight)
                    .keyboardType(.decimalPad)
                    .padding()
                    .background(Color(hex: "#111111"))
                    .cornerRadius(12)
                    .foregroundColor(.white)
                    .overlay(
                        RoundedRectangle(cornerRadius: 12)
                            .stroke(Color(hex: "#1A1A1A"), lineWidth: 1)
                    )
            }
        }
        .frame(maxWidth: .infinity, alignment: .leading)
    }
    
    private var dxaCalibrationStep: some View {
        VStack(alignment: .leading, spacing: 24) {
            Image(systemName: "view.3d")
                .font(.system(size: 48))
                .foregroundColor(Color(hex: "#FF6B35"))
            
            Text("DXA Calibration")
                .font(.system(size: 28, weight: .bold))
                .foregroundColor(.white)
            
            Text("Fitness Protocol uses advanced 3D scanning to estimate body fat. For clinical-grade accuracy, we support DXA scan calibration.")
                .font(.system(size: 16))
                .foregroundColor(Color(hex: "#888888"))
                .lineSpacing(4)
            
            VStack(spacing: 16) {
                infoRow(icon: "1.circle.fill", title: "Take a Baseline Scan", desc: "Perform an in-app 3D scan under strict QC conditions (Grade A or B).")
                infoRow(icon: "2.circle.fill", title: "Get a DXA Scan", desc: "Visit a clinic for a Dual-Energy X-ray Absorptiometry scan within 48 hours.")
                infoRow(icon: "3.circle.fill", title: "Enter Your Results", desc: "Input your DXA body fat percentage. Our AI will compute a personalized offset for all future scans.")
            }
            .padding(.top, 16)
        }
        .frame(maxWidth: .infinity, alignment: .leading)
    }
    
    private func infoRow(icon: String, title: String, desc: String) -> some View {
        HStack(alignment: .top, spacing: 16) {
            Image(systemName: icon)
                .font(.system(size: 24))
                .foregroundColor(Color(hex: "#FF6B35"))
            
            VStack(alignment: .leading, spacing: 4) {
                Text(title)
                    .font(.system(size: 16, weight: .semibold))
                    .foregroundColor(.white)
                Text(desc)
                    .font(.system(size: 14))
                    .foregroundColor(Color(hex: "#888888"))
                    .fixedSize(horizontal: false, vertical: true)
            }
        }
    }
    
    private func completeOnboarding() {
        // Save preferences to SecureStorage, request notification permissions, and navigate to Home
        UserDefaults.standard.set(true, forKey: "hasCompletedOnboarding")
    }
}
