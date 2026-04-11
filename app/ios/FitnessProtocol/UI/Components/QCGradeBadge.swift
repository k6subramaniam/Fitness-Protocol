import SwiftUI

public struct QCGradeBadge: View {
    public let grade: QCGrade
    public var size: CGFloat = 24
    
    public init(grade: QCGrade, size: CGFloat = 24) {
        self.grade = grade
        self.size = size
    }
    
    public var body: some View {
        Text(grade.rawValue)
            .font(.system(size: size * 0.5, weight: .bold))
            .foregroundColor(grade == .C ? .black : .white)
            .frame(width: size, height: size)
            .background(colorForGrade)
            .clipShape(Circle())
    }
    
    private var colorForGrade: Color {
        switch grade {
        case .A: return Color.successGreen
        case .B: return Color.infoBlue
        case .C: return Color.warningYellow
        case .D: return Color.errorRed
        }
    }
}

struct QCGradeBadge_Previews: PreviewProvider {
    static var previews: some View {
        HStack(spacing: 16) {
            QCGradeBadge(grade: .A)
            QCGradeBadge(grade: .B)
            QCGradeBadge(grade: .C)
            QCGradeBadge(grade: .D)
        }
        .padding()
        .background(Color.amoledBlack)
        .previewLayout(.sizeThatFits)
    }
}
