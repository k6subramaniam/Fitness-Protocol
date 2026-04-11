import SwiftUI

public struct HomeScreen: View {
    @State private var showCoach = false
    @State private var showProgress = false
    @State private var showScan = false
    
    public init() {}
    
    public var body: some View {
        NavigationView {
            ScrollView {
                VStack(spacing: 16) {
                    // Header
                    HStack {
                        Text("Fitness Protocol")
                            .font(FPTypography.h1)
                            .foregroundColor(Color.textPrimary)
                        Spacer()
                        Circle()
                            .fill(Color.surfaceDark)
                            .frame(width: 40, height: 40)
                            .overlay(Text("JD").foregroundColor(.white).font(FPTypography.h3))
                    }
                    .padding(.bottom, 8)
                    
                    // Readiness HUD
                    VStack(spacing: 12) {
                        HStack {
                            VStack(alignment: .leading, spacing: 4) {
                                Text("Readiness")
                                    .font(FPTypography.h2)
                                    .foregroundColor(Color.textPrimary)
                                Text("Sleep: 85% · HRV: 72% · RHR: 58bpm")
                                    .font(FPTypography.caption)
                                    .foregroundColor(Color.textSecondary)
                            }
                            Spacer()
                            ReadinessGauge(score: 55).frame(width: 60, height: 60)
                        }
                        
                        // Warning if < 60 (Mocked to 55)
                        HStack {
                            Image(systemName: "exclamationmark.triangle.fill")
                                .foregroundColor(Color.warningYellow)
                            Text("Deload recommended today.")
                                .font(FPTypography.small)
                                .foregroundColor(Color.warningYellow)
                            Spacer()
                        }
                        .padding(8)
                        .background(Color.warningYellow.opacity(0.1))
                        .cornerRadius(8)
                    }
                    .fpCardStyle()
                    
                    // Today's Workout
                    VStack(alignment: .leading, spacing: 12) {
                        Text("Today's Workout")
                            .font(FPTypography.h2)
                            .foregroundColor(Color.textPrimary)
                        
                        HStack {
                            VStack(alignment: .leading, spacing: 4) {
                                Text("Day 3 — Pull")
                                    .font(FPTypography.h3)
                                    .foregroundColor(Color.textPrimary)
                                Text("Back, Biceps, Rear Delts · 45 min")
                                    .font(FPTypography.caption)
                                    .foregroundColor(Color.textSecondary)
                            }
                            Spacer()
                        }
                        
                        FPPrimaryButton(title: "Start Workout") {
                            // Action handled by tab navigation in real app
                        }
                    }
                    .fpCardStyle()
                    
                    // Last Scan Summary
                    VStack(alignment: .leading, spacing: 12) {
                        HStack {
                            Text("Last Scan")
                                .font(FPTypography.h2)
                                .foregroundColor(Color.textPrimary)
                            Spacer()
                            Text("Oct 24, 2026")
                                .font(FPTypography.caption)
                                .foregroundColor(Color.textSecondary)
                        }
                        
                        HStack {
                            CIBandView(estimate: 14.5, ciLower: 13.2, ciUpper: 15.8)
                            Spacer()
                            QCGradeBadge(grade: .A, size: 32)
                        }
                        
                        Button(action: { showProgress = true }) {
                            Text("View Progress Details")
                                .font(FPTypography.body)
                                .foregroundColor(Color.primaryOrange)
                                .frame(maxWidth: .infinity)
                                .padding(.vertical, 8)
                                .overlay(RoundedRectangle(cornerRadius: 8).stroke(Color.primaryOrange, lineWidth: 1))
                        }
                    }
                    .fpCardStyle()
                    
                    // Macro Summary
                    VStack(alignment: .leading, spacing: 12) {
                        HStack {
                            Text("Macros")
                                .font(FPTypography.h2)
                                .foregroundColor(Color.textPrimary)
                            Spacer()
                            Text("1,850 / 2,400 kcal")
                                .font(FPTypography.caption)
                                .foregroundColor(Color.textSecondary)
                        }
                        
                        // Horizontal Bar
                        GeometryReader { geo in
                            HStack(spacing: 2) {
                                Rectangle().fill(Color.primaryOrange).frame(width: geo.size.width * 0.4) // Protein
                                Rectangle().fill(Color.infoBlue).frame(width: geo.size.width * 0.3) // Carbs
                                Rectangle().fill(Color.warningYellow).frame(width: geo.size.width * 0.15) // Fat
                                Rectangle().fill(Color.surfaceDark).frame(width: geo.size.width * 0.15) // Remaining
                            }
                            .cornerRadius(4)
                        }
                        .frame(height: 8)
                        
                        HStack {
                            Text("Protein: 140g").foregroundColor(Color.primaryOrange)
                            Spacer()
                            Text("Carbs: 180g").foregroundColor(Color.infoBlue)
                            Spacer()
                            Text("Fat: 55g").foregroundColor(Color.warningYellow)
                        }
                        .font(FPTypography.tiny)
                    }
                    .fpCardStyle()
                    
                    // AI Coach Quick Access
                    VStack(alignment: .leading, spacing: 12) {
                        HStack {
                            Image(systemName: "sparkles")
                                .foregroundColor(Color.primaryOrange)
                            Text("Dr. Chen")
                                .font(FPTypography.h2)
                                .foregroundColor(Color.textPrimary)
                        }
                        
                        Text("Your recovery is low today. I recommend swapping your heavy deadlifts for light rows and prioritizing sleep tonight.")
                            .font(FPTypography.body)
                            .foregroundColor(Color.textSecondary)
                            .lineLimit(2)
                        
                        Button(action: { showCoach = true }) {
                            Text("Chat with Dr. Chen")
                                .font(FPTypography.body)
                                .foregroundColor(Color.amoledBlack)
                                .frame(maxWidth: .infinity)
                                .padding(.vertical, 12)
                                .background(Color.textPrimary)
                                .cornerRadius(8)
                        }
                    }
                    .fpCardStyle()
                }
                .padding(16)
            }
            .background(Color.amoledBlack.ignoresSafeArea())
            .navigationBarHidden(true)
            .background(
                NavigationLink(destination: CoachScreen(), isActive: $showCoach) { EmptyView() }
            )
            .background(
                NavigationLink(destination: ProgressScreen(), isActive: $showProgress) { EmptyView() }
            )
        }
    }
}

struct HomeScreen_Previews: PreviewProvider {
    static var previews: some View {
        HomeScreen()
    }
}
