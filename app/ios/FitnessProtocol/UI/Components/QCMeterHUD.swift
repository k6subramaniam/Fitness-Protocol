import SwiftUI

public struct QCMeterHUD: View {
    public let summary: QCSummary
    public let isCompact: Bool
    
    public init(summary: QCSummary, isCompact: Bool = false) {
        self.summary = summary
        self.isCompact = isCompact
    }
    
    public var body: some View {
        VStack(alignment: .leading, spacing: 12) {
            ForEach(summary.meters) { meter in
                if isCompact {
                    CompactMeterView(meter: meter)
                } else {
                    FullMeterView(meter: meter)
                }
            }
        }
        .padding(isCompact ? 8 : 12)
        .background(Color.surfaceDark.opacity(0.8))
        .cornerRadius(12)
    }
}

private struct FullMeterView: View {
    let meter: MeterResult
    
    var body: some View {
        VStack(alignment: .leading, spacing: 4) {
            HStack {
                Image(systemName: iconForMeter(meter.name))
                    .font(.system(size: FPIcons.inlineIcon))
                    .foregroundColor(colorForStatus(meter.status))
                    .frame(width: 20)
                
                Text(meter.name)
                    .font(FPTypography.tiny)
                    .foregroundColor(Color.textPrimary)
                
                Spacer()
                
                Text("\(Int(meter.score))")
                    .font(FPTypography.tiny)
                    .foregroundColor(Color.textSecondary)
            }
            
            GeometryReader { geo in
                ZStack(alignment: .leading) {
                    Rectangle()
                        .fill(Color.border)
                        .frame(height: 4)
                        .cornerRadius(2)
                    
                    Rectangle()
                        .fill(colorForStatus(meter.status))
                        .frame(width: max(0, min(geo.size.width, geo.size.width * CGFloat(meter.score) / 100.0)), height: 4)
                        .cornerRadius(2)
                        .animation(.easeInOut(duration: 0.3), value: meter.score)
                }
            }
            .frame(height: 4)
        }
        .frame(width: 120)
    }
}

private struct CompactMeterView: View {
    let meter: MeterResult
    
    var body: some View {
        Circle()
            .fill(colorForStatus(meter.status))
            .frame(width: 8, height: 8)
            .animation(.easeInOut(duration: 0.3), value: meter.status)
    }
}

private func iconForMeter(_ name: String) -> String {
    switch name.lowercased() {
    case "framing": return "person.crop.rectangle"
    case "lighting": return "sun.max.fill"
    case "sharpness": return "camera.aperture"
    case "motion": return "figure.walk.motion"
    case "occlusion": return "eye.slash.fill"
    case "distance": return "ruler.fill"
    case "breath": return "wind"
    default: return "circle.fill"
    }
}

private func colorForStatus(_ status: MeterStatus) -> Color {
    switch status {
    case .OK: return Color.successGreen
    case .WARN: return Color.warningYellow
    case .FAIL: return Color.errorRed
    }
}

struct QCMeterHUD_Previews: PreviewProvider {
    static var previews: some View {
        let sampleSummary = QCSummary(grade: .B, meters: [
            MeterResult(name: "Framing", score: 100, status: .OK),
            MeterResult(name: "Lighting", score: 85, status: .WARN),
            MeterResult(name: "Sharpness", score: 92, status: .OK),
            MeterResult(name: "Motion", score: 40, status: .FAIL),
            MeterResult(name: "Occlusion", score: 100, status: .OK),
            MeterResult(name: "Distance", score: 98, status: .OK),
            MeterResult(name: "Breath", score: 95, status: .OK)
        ])
        
        ZStack {
            Color.amoledBlack.ignoresSafeArea()
            QCMeterHUD(summary: sampleSummary, isCompact: false)
        }
    }
}
