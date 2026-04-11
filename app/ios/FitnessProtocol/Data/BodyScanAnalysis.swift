import Foundation

/**
 * Represents raw frame data captured during a body scan.
 */
public struct FrameData {
    public let timestamp: TimeInterval
    public let imageData: Data
    public let depthData: Data?
    
    public init(timestamp: TimeInterval, imageData: Data, depthData: Data? = nil) {
        self.timestamp = timestamp
        self.imageData = imageData
        self.depthData = depthData
    }
}

/**
 * Orchestrates the Quality Control (QC) evaluation of scan frames.
 */
public class QCOrchestrator {
    public init() {}
    
    /**
     * Evaluates a sequence of frames to produce a QC summary.
     */
    public func evaluate(frames: [FrameData]) -> QCSummary {
        // In a real implementation, this would call into the C++ core via QCBridge
        // For now, we return a mock summary based on the number of frames
        let grade: QCGrade = frames.count > 10 ? .A : .B
        
        return QCSummary(grade: grade, meters: [
            MeterResult(name: "Framing", score: 100, status: .OK),
            MeterResult(name: "Lighting", score: 95, status: .OK),
            MeterResult(name: "Sharpness", score: 90, status: .OK)
        ])
    }
}

/**
 * Analyzes a body scan capture sequence.
 * @param frames A sequence of FrameData captured during the scan.
 * @return A QCSummary representing the overall quality of the scan.
 */
public func analyzeScan(frames: [FrameData]) -> QCSummary {
    // Handle empty frame sequences gracefully
    guard !frames.isEmpty else {
        print("Warning: Attempted to analyze an empty scan sequence.")
        return QCSummary(grade: .D, meters: [
            MeterResult(name: "General", score: 0, status: .FAIL)
        ])
    }
    
    let orchestrator = QCOrchestrator()
    return orchestrator.evaluate(frames: frames)
}
