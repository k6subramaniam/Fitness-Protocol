import SwiftUI

public struct ChatMessage: Identifiable {
    public let id = UUID()
    public let text: String
    public let isUser: Bool
}

public class CoachViewModel: ObservableObject {
    @Published public var messages: [ChatMessage] = [
        ChatMessage(text: "BF 14.5% (90% CI 13.2–15.8), QC A; Scale LiDAR.\n\nYour body fat is estimated at 14.5%. To continue leaning out, consider a slight caloric deficit of 200 kcal/day while maintaining protein intake.", isUser: false)
    ]
    @Published public var inputText: String = ""
    @Published public var isTriageTriggered: Bool = false
    
    private let redFlags = ["chest pain", "syncope", "injury", "eating disorder", "pregnancy", "edema", "faint", "pass out", "hurt"]
    
    public func sendMessage() {
        let text = inputText.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !text.isEmpty else { return }
        
        messages.append(ChatMessage(text: text, isUser: true))
        inputText = ""
        
        // Safety Triage (P9)
        let lowerText = text.lowercased()
        let triggers = redFlags.filter { lowerText.contains($0) }
        
        if !triggers.isEmpty {
            isTriageTriggered = true
            DispatchQueue.main.asyncAfter(deadline: .now() + 0.5) {
                self.messages.append(ChatMessage(text: "I noticed you mentioned something that might require medical attention. As an AI, I cannot provide medical advice. Please consult with a healthcare professional or doctor immediately regarding these symptoms.", isUser: false))
            }
        } else {
            // Mock AI response
            DispatchQueue.main.asyncAfter(deadline: .now() + 1.0) {
                self.messages.append(ChatMessage(text: "Got it. Let's adjust your macros slightly to prioritize recovery. Increase your carbs by 30g on workout days.", isUser: false))
            }
        }
    }
}

public struct CoachScreen: View {
    @StateObject private var viewModel = CoachViewModel()
    
    public init() {}
    
    public var body: some View {
        VStack(spacing: 0) {
            // Chat Area
            ScrollViewReader { proxy in
                ScrollView {
                    VStack(spacing: 16) {
                        ForEach(viewModel.messages) { message in
                            MessageBubble(message: message)
                                .id(message.id)
                        }
                    }
                    .padding(16)
                }
                .onChange(of: viewModel.messages.count) { _ in
                    if let last = viewModel.messages.last {
                        withAnimation {
                            proxy.scrollTo(last.id, anchor: .bottom)
                        }
                    }
                }
            }
            
            // Input Area
            VStack(spacing: 0) {
                Divider().background(Color.border)
                HStack(spacing: 12) {
                    TextField("Ask Dr. Chen...", text: $viewModel.inputText)
                        .padding(12)
                        .background(Color.surfaceDark)
                        .cornerRadius(20)
                        .foregroundColor(Color.textPrimary)
                        .disabled(viewModel.isTriageTriggered)
                    
                    Button(action: {
                        viewModel.sendMessage()
                    }) {
                        Image(systemName: "arrow.up.circle.fill")
                            .font(.system(size: 32))
                            .foregroundColor(viewModel.inputText.isEmpty || viewModel.isTriageTriggered ? Color.textMuted : Color.primaryOrange)
                    }
                    .disabled(viewModel.inputText.isEmpty || viewModel.isTriageTriggered)
                }
                .padding(16)
                .background(Color.cardBackground)
            }
        }
        .background(Color.amoledBlack.ignoresSafeArea())
        .navigationTitle("Dr. Chen")
        .navigationBarTitleDisplayMode(.inline)
    }
}

private struct MessageBubble: View {
    let message: ChatMessage
    
    var body: some View {
        HStack {
            if message.isUser { Spacer() }
            
            Text(message.text)
                .font(FPTypography.body)
                .foregroundColor(Color.textPrimary)
                .padding(12)
                .background(message.isUser ? Color.cardBackground : Color.surfaceDark)
                .cornerRadius(16)
                .overlay(
                    RoundedRectangle(cornerRadius: 16)
                        .stroke(message.isUser ? Color.border : Color.clear, lineWidth: 1)
                )
            
            if !message.isUser { Spacer() }
        }
    }
}

struct CoachScreen_Previews: PreviewProvider {
    static var previews: some View {
        NavigationView {
            CoachScreen()
        }
    }
}
