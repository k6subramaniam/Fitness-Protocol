import SwiftUI

public struct ReadinessGauge: View {
    public let score: Double
    @State private var animatedScore: Double = 0.0
    
    public init(score: Double) {
        self.score = max(0, min(100, score))
    }
    
    public var body: some View {
        ZStack {
            Circle()
                .stroke(Color.border, lineWidth: 8)
            
            Circle()
                .trim(from: 0, to: CGFloat(animatedScore) / 100.0)
                .stroke(scoreColor, style: StrokeStyle(lineWidth: 8, lineCap: .round))
                .rotationEffect(.degrees(-90))
                .animation(.easeOut(duration: 1.0), value: animatedScore)
            
            VStack(spacing: 2) {
                Text("\(Int(animatedScore))")
                    .font(Font.system(size: 22, weight: .bold))
                    .foregroundColor(Color.textPrimary)
                
                Text("Readiness")
                    .font(FPTypography.caption)
                    .foregroundColor(Color.textSecondary)
            }
        }
        .onAppear {
            animatedScore = score
        }
        .onChange(of: score) { newValue in
            animatedScore = newValue
        }
    }
    
    private var scoreColor: Color {
        switch score {
        case 0...40: return Color.errorRed
        case 41...60: return Color.warningYellow
        case 61...80: return Color.infoBlue
        default: return Color.successGreen
        }
    }
}

struct ReadinessGauge_Previews: PreviewProvider {
    static var previews: some View {
        HStack(spacing: 20) {
            ReadinessGauge(score: 30).frame(width: 100, height: 100)
            ReadinessGauge(score: 55).frame(width: 100, height: 100)
            ReadinessGauge(score: 75).frame(width: 100, height: 100)
            ReadinessGauge(score: 95).frame(width: 100, height: 100)
        }
        .padding()
        .background(Color.amoledBlack)
        .previewLayout(.sizeThatFits)
    }
}
