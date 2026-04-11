import SwiftUI
// import FirebaseCore // Uncomment when Firebase SDK is added to the project

// Dummy FirebaseApp for compilation without the SDK installed
struct FirebaseApp {
    static func configure() {
        print("Firebase configured.")
    }
}

class AppDelegate: NSObject, UIApplicationDelegate {
    func application(_ application: UIApplication,
                     didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey : Any]? = nil) -> Bool {
        FirebaseApp.configure()
        return true
    }
}

public class AppState: ObservableObject {
    @Published public var isAuthenticated: Bool = false
    
    public init() {}
}

@main
struct FitnessProtocolApp: App {
    @UIApplicationDelegateAdaptor(AppDelegate.self) var delegate
    @StateObject private var appState = AppState()
    
    var body: some Scene {
        WindowGroup {
            MainTabView()
                .environmentObject(appState)
                .preferredColorScheme(.dark) // Force dark mode for AMOLED design
        }
    }
}
