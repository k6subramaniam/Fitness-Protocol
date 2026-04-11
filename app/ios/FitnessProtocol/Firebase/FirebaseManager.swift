import Foundation

// Mocking Firebase SDK for compilation
public class FirebaseManager {
    public static let shared = FirebaseManager()
    
    private init() {}
    
    public func logScanCompleted(grade: String, duration: TimeInterval, method: String) {
        print("Firebase Analytics: Logged scan_completed. Grade: \(grade), Duration: \(duration), Method: \(method)")
    }
    
    public func logCoachingInteraction(topic: String) {
        print("Firebase Analytics: Logged coaching_interaction. Topic: \(topic)")
    }
    
    public func logWorkoutCompleted(volume: Double, duration: TimeInterval) {
        print("Firebase Analytics: Logged workout_completed. Volume: \(volume), Duration: \(duration)")
    }
    
    public func recordCrashlyticsError(_ error: Error) {
        print("Firebase Crashlytics: Recorded error - \(error.localizedDescription)")
    }
    
    public func startPerformanceTrace(name: String) -> String {
        print("Firebase Performance: Started trace \(name)")
        return name
    }
    
    public func stopPerformanceTrace(trace: String) {
        print("Firebase Performance: Stopped trace \(trace)")
    }
    
    public func fetchRemoteConfig(completion: @escaping ([String: Any]) -> Void) {
        print("Firebase Remote Config: Fetched config")
        completion(["enable_3d_scan": true, "qc_strict_mode": false])
    }
}
