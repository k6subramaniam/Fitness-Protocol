import SwiftUI

public struct DXACalibrationModal: View {
    @Environment(\.presentationMode) var presentationMode
    
    public let currentAIEstimate: Double
    public let currentGrade: QCGrade
    public let isScaleLocked: Bool
    
    @State private var dxaInput: String = ""
    @State private var showConfirmation: Bool = false
    @State private var showSuccess: Bool = false
    @State private var errorMessage: String?
    
    public init(currentAIEstimate: Double, currentGrade: QCGrade, isScaleLocked: Bool) {
        self.currentAIEstimate = currentAIEstimate
        self.currentGrade = currentGrade
        self.isScaleLocked = isScaleLocked
    }
    
    public var body: some View {
        NavigationView {
            ZStack {
                Color.amoledBlack.ignoresSafeArea()
                
                VStack(spacing: 24) {
                    if showSuccess {
                        successView
                    } else {
                        inputView
                    }
                }
                .padding()
            }
            .navigationTitle("DXA Calibration")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .navigationBarTrailing) {
                    Button("Close") {
                        presentationMode.wrappedValue.dismiss()
                    }
                    .foregroundColor(Color.primaryOrange)
                }
            }
            .alert(isPresented: $showConfirmation) {
                Alert(
                    title: Text("Confirm Large Difference"),
                    message: Text("The entered DXA value differs from your scan by more than 10 percentage points. Are you sure this is correct?"),
                    primaryButton: .default(Text("Confirm")) {
                        applyCalibration()
                    },
                    secondaryButton: .cancel()
                )
            }
        }
        .preferredColorScheme(.dark)
    }
    
    private var inputView: some View {
        VStack(alignment: .leading, spacing: 20) {
            Text("Enter your DXA body fat %")
                .font(FPTypography.h2)
                .foregroundColor(Color.textPrimary)
            
            TextField("e.g. 15.5", text: $dxaInput)
                .keyboardType(.decimalPad)
                .font(FPTypography.h1)
                .foregroundColor(Color.textPrimary)
                .padding()
                .background(Color.cardBackground)
                .cornerRadius(8)
                .overlay(
                    RoundedRectangle(cornerRadius: 8)
                        .stroke(Color.border, lineWidth: 1)
                )
            
            if let error = errorMessage {
                Text(error)
                    .font(FPTypography.caption)
                    .foregroundColor(Color.errorRed)
            }
            
            VStack(alignment: .leading, spacing: 8) {
                Text("Requirements:")
                    .font(FPTypography.h3)
                    .foregroundColor(Color.textPrimary)
                
                HStack {
                    Image(systemName: (currentGrade == .A || currentGrade == .B) ? "checkmark.circle.fill" : "xmark.circle.fill")
                        .foregroundColor((currentGrade == .A || currentGrade == .B) ? Color.successGreen : Color.errorRed)
                    Text("Grade A or B scan")
                        .font(FPTypography.body)
                        .foregroundColor(Color.textSecondary)
                }
                
                HStack {
                    Image(systemName: isScaleLocked ? "checkmark.circle.fill" : "xmark.circle.fill")
                        .foregroundColor(isScaleLocked ? Color.successGreen : Color.errorRed)
                    Text("Locked scale measurement")
                        .font(FPTypography.body)
                        .foregroundColor(Color.textSecondary)
                }
            }
            .padding()
            .background(Color.surfaceDark)
            .cornerRadius(8)
            
            Spacer()
            
            Button(action: handleCalibrate) {
                Text("Calibrate")
                    .font(FPTypography.h2)
                    .foregroundColor(.white)
                    .frame(maxWidth: .infinity)
                    .padding()
                    .background(canCalibrate ? Color.primaryGradient : LinearGradient(colors: [Color.border], startPoint: .leading, endPoint: .trailing))
                    .cornerRadius(12)
            }
            .disabled(!canCalibrate)
        }
    }
    
    private var successView: some View {
        VStack(spacing: 24) {
            Spacer()
            
            Image(systemName: "checkmark.circle.fill")
                .font(.system(size: 64))
                .foregroundColor(Color.successGreen)
            
            Text("Calibration Applied")
                .font(FPTypography.h1)
                .foregroundColor(Color.textPrimary)
            
            Text("Future scans with A/B grade will use this calibration.")
                .font(FPTypography.body)
                .foregroundColor(Color.textSecondary)
                .multilineTextAlignment(.center)
            
            Spacer()
            
            Button(action: {
                presentationMode.wrappedValue.dismiss()
            }) {
                Text("Done")
                    .font(FPTypography.h2)
                    .foregroundColor(.white)
                    .frame(maxWidth: .infinity)
                    .padding()
                    .background(Color.primaryGradient)
                    .cornerRadius(12)
            }
        }
    }
    
    private var canCalibrate: Bool {
        let hasValidGrade = (currentGrade == .A || currentGrade == .B)
        let hasValidInput = Double(dxaInput) != nil
        return hasValidGrade && isScaleLocked && hasValidInput
    }
    
    private func handleCalibrate() {
        guard let dxaValue = Double(dxaInput) else {
            errorMessage = "Please enter a valid number."
            return
        }
        
        errorMessage = nil
        let diff = abs(dxaValue - currentAIEstimate)
        
        if diff > 10.0 {
            showConfirmation = true
        } else {
            applyCalibration()
        }
    }
    
    private func applyCalibration() {
        // In a real app, we would create the CalibrationMapping and save it to the user's profile
        // let mapping = CalibrationMapping(...)
        
        withAnimation {
            showSuccess = true
        }
    }
}

struct DXACalibrationModal_Previews: PreviewProvider {
    static var previews: some View {
        DXACalibrationModal(currentAIEstimate: 15.0, currentGrade: .A, isScaleLocked: true)
    }
}
