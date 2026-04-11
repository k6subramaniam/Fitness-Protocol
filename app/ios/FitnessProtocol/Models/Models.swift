import Foundation

public enum QCGrade: String {
    case A, B, C, D
}

public enum AdherenceStatus {
    case completed
    case planned
    case rest
}

public struct AdherenceDay: Identifiable {
    public let id = UUID()
    public let date: Date
    public let status: AdherenceStatus
    
    public init(date: Date, status: AdherenceStatus) {
        self.date = date
        self.status = status
    }
}
