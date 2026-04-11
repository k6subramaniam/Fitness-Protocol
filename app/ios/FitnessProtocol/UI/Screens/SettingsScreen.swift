import SwiftUI

public struct SettingsScreen: View {
    @State private var highContrast = false
    @State private var showDeleteConfirmation = false
    
    public init() {}
    
    public var body: some View {
        ScrollView {
            VStack(spacing: 24) {
                Text("Settings")
                    .font(FPTypography.h1)
                    .foregroundColor(Color.textPrimary)
                    .frame(maxWidth: .infinity, alignment: .leading)
                    .padding(.horizontal, 16)
                    .padding(.top, 16)
                
                // Profile
                SettingsSection(title: "Profile") {
                    SettingsRow(title: "Age, Height, Weight", value: "32, 180cm, 80kg")
                    SettingsRow(title: "Goals", value: "Lean Bulk")
                    SettingsRow(title: "Injury Notes", value: "None")
                }
                
                // Scan Settings
                SettingsSection(title: "Scan Settings") {
                    SettingsRow(title: "Preferred Capture Mode", value: "3D (LiDAR)")
                    SettingsRow(title: "QC Sensitivity", value: "Strict")
                }
                
                // AI Coach
                SettingsSection(title: "AI Coach") {
                    SettingsRow(title: "Response Language", value: "English")
                    SettingsRow(title: "Coaching Focus", value: "Hypertrophy")
                }
                
                // Preferences
                SettingsSection(title: "Preferences") {
                    Toggle("High Contrast Mode", isOn: $highContrast)
                        .font(FPTypography.body)
                        .foregroundColor(Color.textPrimary)
                        .tint(Color.primaryOrange)
                }
                
                // Data Management
                SettingsSection(title: "Data Management") {
                    Button("Export Data") {}
                        .font(FPTypography.body)
                        .foregroundColor(Color.infoBlue)
                    
                    Button("Delete All Data") {
                        showDeleteConfirmation = true
                    }
                    .font(FPTypography.body)
                    .foregroundColor(Color.errorRed)
                }
                
                // About
                SettingsSection(title: "About") {
                    SettingsRow(title: "App Version", value: "1.0.0")
                    SettingsRow(title: "Model Version", value: "v1_2d")
                    Button("Privacy Policy") {}
                        .font(FPTypography.body)
                        .foregroundColor(Color.textSecondary)
                    Button("Wellness Disclaimer") {}
                        .font(FPTypography.body)
                        .foregroundColor(Color.textSecondary)
                }
            }
            .padding(.bottom, 40)
        }
        .background(Color.amoledBlack.ignoresSafeArea())
        .alert(isPresented: $showDeleteConfirmation) {
            Alert(
                title: Text("Delete All Data?"),
                message: Text("This action cannot be undone. All scans, workouts, and profile data will be permanently deleted."),
                primaryButton: .destructive(Text("Delete")) {
                    // Handle deletion
                },
                secondaryButton: .cancel()
            )
        }
    }
}

private struct SettingsSection<Content: View>: View {
    let title: String
    let content: Content
    
    init(title: String, @ViewBuilder content: () -> Content) {
        self.title = title
        self.content = content
    }
    
    var body: some View {
        VStack(alignment: .leading, spacing: 16) {
            Text(title)
                .font(FPTypography.h2)
                .foregroundColor(Color.textPrimary)
                .padding(.horizontal, 16)
            
            VStack(alignment: .leading, spacing: 16) {
                content
            }
            .fpCardStyle()
            .padding(.horizontal, 16)
        }
    }
}

private struct SettingsRow: View {
    let title: String
    let value: String
    
    var body: some View {
        HStack {
            Text(title)
                .font(FPTypography.body)
                .foregroundColor(Color.textPrimary)
            Spacer()
            Text(value)
                .font(FPTypography.body)
                .foregroundColor(Color.textSecondary)
        }
    }
}

struct SettingsScreen_Previews: PreviewProvider {
    static var previews: some View {
        SettingsScreen()
    }
}
