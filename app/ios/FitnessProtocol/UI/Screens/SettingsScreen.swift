import SwiftUI

public struct SettingsScreen: View {
    @State private var highContrast = false
    @State private var showDeleteConfirmation = false
    @State private var notificationsEnabled = true
    @State private var workoutReminders = true
    @State private var scanReminders = true
    @State private var appleHealthSync = true
    @State private var isMetric = true
    @State private var coachingVoice = true
    
    public init() {}
    
    public var body: some View {
        ScrollView {
            VStack(spacing: 32) {
                VStack(alignment: .leading, spacing: 8) {
                    Text("Settings")
                        .font(FPTypography.h1)
                        .foregroundColor(Color.textPrimary)
                    Text("Customize your fitness protocol experience")
                        .font(FPTypography.caption)
                        .foregroundColor(Color.textSecondary)
                }
                .frame(maxWidth: .infinity, alignment: .leading)
                .padding(.horizontal, 16)
                .padding(.top, 16)
                
                // Profile
                SettingsSection(title: "Profile") {
                    NavigationLink(destination: Text("Edit Profile")) {
                        SettingsRow(title: "Personal Info", value: "32y, 180cm, 80kg", showChevron: true)
                    }
                    Divider().background(Color.border)
                    NavigationLink(destination: Text("Edit Goals")) {
                        SettingsRow(title: "Current Goal", value: "Lean Bulk", showChevron: true)
                    }
                    Divider().background(Color.border)
                    NavigationLink(destination: Text("Injury Notes")) {
                        SettingsRow(title: "Injury Notes", value: "None", showChevron: true)
                    }
                }
                
                // Units & Preferences
                SettingsSection(title: "Preferences") {
                    HStack {
                        Text("Units")
                            .font(FPTypography.body)
                            .foregroundColor(Color.textPrimary)
                        Spacer()
                        Picker("Units", selection: $isMetric) {
                            Text("Metric").tag(true)
                            Text("Imperial").tag(false)
                        }
                        .pickerStyle(SegmentedPickerStyle())
                        .frame(width: 160)
                    }
                    Divider().background(Color.border)
                    Toggle("High Contrast Mode", isOn: $highContrast)
                        .font(FPTypography.body)
                        .foregroundColor(Color.textPrimary)
                        .tint(Color.primaryOrange)
                }
                
                // Notifications
                SettingsSection(title: "Notifications") {
                    Toggle("Enable Notifications", isOn: $notificationsEnabled)
                        .font(FPTypography.body)
                        .foregroundColor(Color.textPrimary)
                        .tint(Color.primaryOrange)
                    
                    if notificationsEnabled {
                        Divider().background(Color.border)
                        Toggle("Workout Reminders", isOn: $workoutReminders)
                            .font(FPTypography.body)
                            .foregroundColor(Color.textSecondary)
                            .tint(Color.primaryOrange)
                        Divider().background(Color.border)
                        Toggle("Scan Reminders", isOn: $scanReminders)
                            .font(FPTypography.body)
                            .foregroundColor(Color.textSecondary)
                            .tint(Color.primaryOrange)
                    }
                }
                
                // Integrations
                SettingsSection(title: "Integrations") {
                    HStack {
                        Image(systemName: "heart.fill")
                            .foregroundColor(.red)
                        Toggle("Apple Health Sync", isOn: $appleHealthSync)
                            .font(FPTypography.body)
                            .foregroundColor(Color.textPrimary)
                            .tint(Color.primaryOrange)
                    }
                }
                
                // Scan Settings
                SettingsSection(title: "Scan Settings") {
                    SettingsRow(title: "Preferred Capture Mode", value: "3D (LiDAR)")
                    Divider().background(Color.border)
                    SettingsRow(title: "QC Sensitivity", value: "Strict")
                }
                
                // AI Coach
                SettingsSection(title: "AI Coach") {
                    SettingsRow(title: "Response Language", value: "English")
                    Divider().background(Color.border)
                    SettingsRow(title: "Coaching Focus", value: "Hypertrophy")
                    Divider().background(Color.border)
                    Toggle("Voice Feedback", isOn: $coachingVoice)
                        .font(FPTypography.body)
                        .foregroundColor(Color.textPrimary)
                        .tint(Color.primaryOrange)
                }
                
                // Data Management
                SettingsSection(title: "Data Management") {
                    Button(action: {}) {
                        HStack {
                            Text("Export Data")
                            Spacer()
                            Image(systemName: "square.and.arrow.up")
                        }
                        .font(FPTypography.body)
                        .foregroundColor(Color.infoBlue)
                    }
                    Divider().background(Color.border)
                    Button(action: { showDeleteConfirmation = true }) {
                        HStack {
                            Text("Delete All Data")
                            Spacer()
                            Image(systemName: "trash")
                        }
                        .font(FPTypography.body)
                        .foregroundColor(Color.errorRed)
                    }
                }
                
                // About
                SettingsSection(title: "About") {
                    SettingsRow(title: "App Version", value: "1.2.4")
                    Divider().background(Color.border)
                    SettingsRow(title: "Model Version", value: "v1_2d_optimized")
                    Divider().background(Color.border)
                    Button("Privacy Policy") {}
                        .font(FPTypography.body)
                        .foregroundColor(Color.textSecondary)
                    Divider().background(Color.border)
                    Button("Wellness Disclaimer") {}
                        .font(FPTypography.body)
                        .foregroundColor(Color.textSecondary)
                }
                
                // Sign Out
                Button(action: {}) {
                    Text("Sign Out")
                        .font(FPTypography.bodyBold)
                        .foregroundColor(.white)
                        .frame(maxWidth: .infinity)
                        .padding()
                        .background(Color.surfaceDark)
                        .cornerRadius(12)
                        .overlay(RoundedRectangle(cornerRadius: 12).stroke(Color.border, lineWidth: 1))
                }
                .padding(.horizontal, 16)
            }
            .padding(.bottom, 60)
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
    var showChevron: Bool = false
    
    var body: some View {
        HStack {
            Text(title)
                .font(FPTypography.body)
                .foregroundColor(Color.textPrimary)
            Spacer()
            HStack(spacing: 8) {
                Text(value)
                    .font(FPTypography.body)
                    .foregroundColor(Color.textSecondary)
                
                if showChevron {
                    Image(systemName: "chevron.right")
                        .font(.system(size: 14, weight: .semibold))
                        .foregroundColor(Color.textMuted)
                }
            }
        }
    }
}

struct SettingsScreen_Previews: PreviewProvider {
    static var previews: some View {
        SettingsScreen()
    }
}
