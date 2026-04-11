import Foundation
import HealthKit

public class HealthKitManager: ObservableObject {
    public static let shared = HealthKitManager()
    private let healthStore = HKHealthStore()
    
    @Published public var readinessScore: Double = 0.0
    @Published public var isDeloadRecommended: Bool = false
    
    public init() {}
    
    public func requestAuthorization(completion: @escaping (Bool, Error?) -> Void) {
        guard HKHealthStore.isHealthDataAvailable() else {
            completion(false, NSError(domain: "HealthKitManager", code: 1, userInfo: [NSLocalizedDescriptionKey: "HealthKit not available"]))
            return
        }
        
        let typesToRead: Set<HKObjectType> = [
            HKObjectType.categoryType(forIdentifier: .sleepAnalysis)!,
            HKObjectType.quantityType(forIdentifier: .heartRateVariabilitySDNN)!,
            HKObjectType.quantityType(forIdentifier: .restingHeartRate)!
        ]
        
        healthStore.requestAuthorization(toShare: nil, read: typesToRead) { success, error in
            completion(success, error)
        }
    }
    
    public func fetchReadinessData() {
        // In a real app, these would be asynchronous HKStatisticsQueries.
        // For this implementation, we simulate the fetch and compute the score.
        
        let mockSleepHours = 6.5
        let mockHRV = 45.0 // ms
        let mockRHR = 62.0 // bpm
        
        computeReadiness(sleepHours: mockSleepHours, hrv: mockHRV, rhr: mockRHR)
    }
    
    private func computeReadiness(sleepHours: Double, hrv: Double, rhr: Double) {
        // Algorithm:
        // Sleep: 8 hours = 100%. Weight = 40%
        // HRV: Baseline 60ms = 100%. Weight = 40%
        // RHR: Baseline 60bpm = 100%. Weight = 20%
        
        let sleepScore = min(100.0, (sleepHours / 8.0) * 100.0)
        let hrvScore = min(100.0, (hrv / 60.0) * 100.0)
        let rhrScore = max(0.0, 100.0 - (rhr - 60.0))
        
        let totalScore = (sleepScore * 0.4) + (hrvScore * 0.4) + (rhrScore * 0.2)
        
        DispatchQueue.main.async {
            self.readinessScore = totalScore
            self.isDeloadRecommended = totalScore < 60.0
        }
    }
}
