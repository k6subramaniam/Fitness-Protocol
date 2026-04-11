import SwiftUI

public struct CIBandView: View {
    public let estimate: Double
    public let ciLower: Double
    public let ciUpper: Double
    
    public init(estimate: Double, ciLower: Double, ciUpper: Double) {
        self.estimate = estimate
        self.ciLower = ciLower
        self.ciUpper = ciUpper
    }
    
    public var body: some View {
        VStack(spacing: 8) {
            Text("\(estimate, specifier: "%.1f")%")
                .font(Font.system(size: 16, weight: .bold))
                .foregroundColor(Color.textPrimary)
            
            HStack(spacing: 8) {
                Text("\(ciLower, specifier: "%.1f")")
                    .font(Font.system(size: 11))
                    .foregroundColor(Color.textSecondary)
                
                Rectangle()
                    .fill(
                        LinearGradient(
                            gradient: Gradient(colors: [Color.clear, Color.primaryOrange, Color.clear]),
                            startPoint: .leading,
                            endPoint: .trailing
                        )
                    )
                    .frame(height: 8)
                    .cornerRadius(4)
                
                Text("\(ciUpper, specifier: "%.1f")")
                    .font(Font.system(size: 11))
                    .foregroundColor(Color.textSecondary)
            }
        }
    }
}

struct CIBandView_Previews: PreviewProvider {
    static var previews: some View {
        CIBandView(estimate: 15.2, ciLower: 13.5, ciUpper: 16.9)
            .padding()
            .background(Color.amoledBlack)
            .previewLayout(.sizeThatFits)
    }
}
