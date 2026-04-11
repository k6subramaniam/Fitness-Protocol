import SwiftUI

public enum TabSelection {
    case home, workout, scan, nutrition, settings
}

public struct MainTabView: View {
    @State private var selectedTab: TabSelection = .home
    
    public init() {}
    
    public var body: some View {
        VStack(spacing: 0) {
            // Current View
            ZStack {
                Color.amoledBlack.ignoresSafeArea()
                
                switch selectedTab {
                case .home:
                    HomeScreen()
                case .workout:
                    WorkoutScreen()
                case .scan:
                    BodyScanScreen()
                case .nutrition:
                    NutritionScreen()
                case .settings:
                    SettingsScreen()
                }
            }
            
            // Custom Tab Bar
            CustomTabBar(selectedTab: $selectedTab)
        }
        .ignoresSafeArea(.keyboard, edges: .bottom)
        .background(Color.amoledBlack)
    }
}

struct CustomTabBar: View {
    @Binding var selectedTab: TabSelection
    
    var body: some View {
        VStack(spacing: 0) {
            Rectangle()
                .fill(Color.border)
                .frame(height: 1)
            
            HStack {
                TabBarItem(icon: "house.fill", title: "Home", isSelected: selectedTab == .home) {
                    selectedTab = .home
                }
                
                Spacer()
                
                TabBarItem(icon: "dumbbell.fill", title: "Workout", isSelected: selectedTab == .workout) {
                    selectedTab = .workout
                }
                
                Spacer()
                
                // Center Prominent Scan Button
                Button(action: {
                    selectedTab = .scan
                }) {
                    ZStack {
                        Circle()
                            .fill(Color.primaryGradient)
                            .frame(width: 56, height: 56)
                            .shadow(color: Color.primaryOrange.opacity(0.3), radius: 8, x: 0, y: 4)
                        
                        Image(systemName: "camera.fill")
                            .font(.system(size: FPIcons.navigation, weight: .bold))
                            .foregroundColor(.white)
                    }
                    .offset(y: -16)
                }
                
                Spacer()
                
                TabBarItem(icon: "fork.knife", title: "Nutrition", isSelected: selectedTab == .nutrition) {
                    selectedTab = .nutrition
                }
                
                Spacer()
                
                TabBarItem(icon: "gearshape.fill", title: "Settings", isSelected: selectedTab == .settings) {
                    selectedTab = .settings
                }
            }
            .padding(.horizontal, 24)
            .padding(.top, 12)
            // Safe area bottom padding is handled automatically when not ignoring safe area on the VStack bottom
        }
        .background(Color.amoledBlack.ignoresSafeArea(edges: .bottom))
    }
}

struct TabBarItem: View {
    let icon: String
    let title: String
    let isSelected: Bool
    let action: () -> Void
    
    var body: some View {
        Button(action: action) {
            VStack(spacing: 4) {
                Image(systemName: icon)
                    .font(.system(size: FPIcons.navigation))
                
                Text(title)
                    .font(FPTypography.tiny)
            }
            .foregroundColor(isSelected ? Color.primaryOrange : Color.textMuted)
            .frame(maxWidth: .infinity)
        }
    }
}

struct MainTabView_Previews: PreviewProvider {
    static var previews: some View {
        MainTabView()
    }
}
