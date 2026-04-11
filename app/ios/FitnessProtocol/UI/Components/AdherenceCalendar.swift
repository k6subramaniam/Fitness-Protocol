import SwiftUI

public struct AdherenceCalendar: View {
    public let days: [AdherenceDay]
    
    public init(days: [AdherenceDay]) {
        self.days = days
    }
    
    // 7 columns for the grid
    private let columns = Array(repeating: GridItem(.flexible(), spacing: 8), count: 7)
    
    public var body: some View {
        LazyVGrid(columns: columns, spacing: 8) {
            ForEach(days) { day in
                DayCell(day: day)
            }
        }
    }
}

private struct DayCell: View {
    let day: AdherenceDay
    
    var body: some View {
        Rectangle()
            .fill(fillColor)
            .aspectRatio(1.0, contentMode: .fit)
            .overlay(
                Rectangle()
                    .stroke(strokeColor, lineWidth: 1)
            )
            .cornerRadius(4)
    }
    
    private var fillColor: Color {
        switch day.status {
        case .completed: return Color.primaryOrange
        case .planned, .rest: return Color.clear
        }
    }
    
    private var strokeColor: Color {
        switch day.status {
        case .completed: return Color.primaryOrange
        case .planned: return Color.primaryOrange
        case .rest: return Color.border
        }
    }
}

struct AdherenceCalendar_Previews: PreviewProvider {
    static var previews: some View {
        let sampleDays: [AdherenceDay] = (0..<28).map { i in
            let status: AdherenceStatus
            if i % 7 == 0 || i % 7 == 6 {
                status = .rest
            } else if i < 14 {
                status = .completed
            } else {
                status = .planned
            }
            return AdherenceDay(date: Date().addingTimeInterval(TimeInterval(i * 86400)), status: status)
        }
        
        AdherenceCalendar(days: sampleDays)
            .padding()
            .background(Color.amoledBlack)
            .previewLayout(.sizeThatFits)
    }
}
