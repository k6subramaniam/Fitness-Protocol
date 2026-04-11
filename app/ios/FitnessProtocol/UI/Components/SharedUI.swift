import SwiftUI

public struct FPCardStyle: ViewModifier {
    public func body(content: Content) -> some View {
        content
            .padding(16)
            .background(Color.cardBackground)
            .cornerRadius(12)
            .overlay(RoundedRectangle(cornerRadius: 12).stroke(Color.border, lineWidth: 1))
    }
}

public extension View {
    func fpCardStyle() -> some View {
        self.modifier(FPCardStyle())
    }
}

public struct FPPrimaryButton: View {
    public let title: String
    public let action: () -> Void
    
    public init(title: String, action: @escaping () -> Void) {
        self.title = title
        self.action = action
    }
    
    public var body: some View {
        Button(action: action) {
            Text(title)
                .font(FPTypography.h2)
                .foregroundColor(.white)
                .frame(maxWidth: .infinity)
                .padding()
                .background(Color.primaryGradient)
                .cornerRadius(12)
        }
    }
}
