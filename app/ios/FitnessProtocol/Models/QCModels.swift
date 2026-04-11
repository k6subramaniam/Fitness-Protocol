import Foundation

public enum MeterStatus: String {
    case OK, WARN, FAIL
}

public struct MeterResult: Identifiable {
    public let id = UUID()
    public let name: String
    public let score: Double
    public let status: MeterStatus
    
    public init(name: String, score: Double, status: MeterStatus) {
        self.name = name
        self.score = score
        self.status = status
    }
}

public struct QCSummary {
    public let grade: QCGrade
    public let meters: [MeterResult]
    
    public init(grade: QCGrade, meters: [MeterResult]) {
        self.grade = grade
        self.meters = meters
    }
}

public struct InferenceResult {
    public let bfEstimate: Double
    public let ciLower: Double
    public let ciUpper: Double
    public let grade: QCGrade
    public let method: String
    public let scaleSource: String
    public let fatMassKg: Double
    public let ffmKg: Double
    public let waistCm: Double
    public let hipCm: Double
    public let whr: Double
    public let coachingText: String
    
    public init(bfEstimate: Double, ciLower: Double, ciUpper: Double, grade: QCGrade, method: String, scaleSource: String, fatMassKg: Double, ffmKg: Double, waistCm: Double, hipCm: Double, whr: Double, coachingText: String) {
        self.bfEstimate = bfEstimate
        self.ciLower = ciLower
        self.ciUpper = ciUpper
        self.grade = grade
        self.method = method
        self.scaleSource = scaleSource
        self.fatMassKg = fatMassKg
        self.ffmKg = ffmKg
        self.waistCm = waistCm
        self.hipCm = hipCm
        self.whr = whr
        self.coachingText = coachingText
    }
}

public struct CalibrationMapping {
    public let dxaBfPct: Double
    public let aiBfPct: Double
    public let offset: Double
    public let qcAtCalibration: QCGrade
    public let scaleLockedAtCal: Bool
    public let createdAt: String
    
    public init(dxaBfPct: Double, aiBfPct: Double, offset: Double, qcAtCalibration: QCGrade, scaleLockedAtCal: Bool, createdAt: String) {
        self.dxaBfPct = dxaBfPct
        self.aiBfPct = aiBfPct
        self.offset = offset
        self.qcAtCalibration = qcAtCalibration
        self.scaleLockedAtCal = scaleLockedAtCal
        self.createdAt = createdAt
    }
}
