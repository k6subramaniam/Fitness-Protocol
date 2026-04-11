import SwiftUI
import Charts

public struct ProgressDataPoint: Identifiable {
    public let id = UUID()
    public let date: Date
    public let bf: Double
    public let ciLower: Double
    public let ciUpper: Double
    public let grade: QCGrade
}

public struct ProgressScreen: View {
    @State private var showBadges = true
    @State private var selectedDate: Date?
    @State private var selectedMeasurement: String?
    
    var selectedPoint: ProgressDataPoint? {
        guard let selectedDate else { return nil }
        return data.first { Calendar.current.isDate($0.date, inSameDayAs: selectedDate) }
    }
    
    let data: [ProgressDataPoint] = [
        ProgressDataPoint(date: Calendar.current.date(byAdding: .day, value: -28, to: Date())!, bf: 16.5, ciLower: 15.0, ciUpper: 18.0, grade: .B),
        ProgressDataPoint(date: Calendar.current.date(byAdding: .day, value: -21, to: Date())!, bf: 16.0, ciLower: 14.8, ciUpper: 17.2, grade: .A),
        ProgressDataPoint(date: Calendar.current.date(byAdding: .day, value: -14, to: Date())!, bf: 15.5, ciLower: 14.2, ciUpper: 16.8, grade: .A),
        ProgressDataPoint(date: Calendar.current.date(byAdding: .day, value: -7, to: Date())!, bf: 15.0, ciLower: 13.5, ciUpper: 16.5, grade: .C),
        ProgressDataPoint(date: Date(), bf: 14.5, ciLower: 13.2, ciUpper: 15.8, grade: .A)
    ]
    
    public init() {}
    
    public var body: some View {
        ScrollView {
            VStack(spacing: 24) {
                // BF% Trend Chart
                VStack(alignment: .leading, spacing: 16) {
                    HStack {
                        Text("Body Fat % Trend")
                            .font(FPTypography.h2)
                            .foregroundColor(Color.textPrimary)
                        Spacer()
                        Toggle("Badges", isOn: $showBadges)
                            .labelsHidden()
                            .toggleStyle(SwitchToggleStyle(tint: Color.primaryOrange))
                    }
                    
                    Chart {
                        ForEach(data) { item in
                            AreaMark(
                                x: .value("Date", item.date),
                                yStart: .value("CI Lower", item.ciLower),
                                yEnd: .value("CI Upper", item.ciUpper)
                            )
                            .foregroundStyle(Color.primaryOrange.opacity(0.2))
                            
                            LineMark(
                                x: .value("Date", item.date),
                                y: .value("BF%", item.bf)
                            )
                            .foregroundStyle(Color.primaryOrange)
                            .symbol(Circle().strokeBorder(lineWidth: 2))
                            
                            if showBadges {
                                PointMark(
                                    x: .value("Date", item.date),
                                    y: .value("BF%", item.bf)
                                )
                                .annotation(position: .top) {
                                    QCGradeBadge(grade: item.grade, size: 16)
                                }
                            }
                            
                            if let selectedPoint, selectedPoint.id == item.id {
                                RuleMark(x: .value("Date", item.date))
                                    .foregroundStyle(Color.white.opacity(0.2))
                                    .offset(y: 0)
                                    .zIndex(-1)
                                
                                PointMark(
                                    x: .value("Date", item.date),
                                    y: .value("BF%", item.bf)
                                )
                                .symbolSize(100)
                                .foregroundStyle(Color.white)
                            }
                        }
                    }
                    .frame(height: 250)
                    .chartYScale(domain: 10...20)
                    .chartXSelection(value: $selectedDate)
                    .chartXAxis {
                        AxisMarks(values: .stride(by: .weekOfYear)) { value in
                            AxisGridLine().foregroundStyle(Color.border)
                            AxisValueLabel(format: .dateTime.month().day(), centered: true)
                                .foregroundStyle(Color.textSecondary)
                        }
                    }
                    .chartYAxis {
                        AxisMarks { value in
                            AxisGridLine().foregroundStyle(Color.border)
                            AxisValueLabel()
                                .foregroundStyle(Color.textSecondary)
                        }
                    }
                    .overlay {
                        if let selectedPoint {
                            VStack(alignment: .leading, spacing: 4) {
                                Text(selectedPoint.date, format: .dateTime.month().day().year())
                                    .font(FPTypography.tiny)
                                    .foregroundColor(Color.textMuted)
                                HStack {
                                    Text("Body Fat:")
                                        .font(FPTypography.caption)
                                        .foregroundColor(Color.textSecondary)
                                    Text("\(selectedPoint.bf, specifier: "%.1f")%")
                                        .font(FPTypography.bodyBold)
                                        .foregroundColor(Color.primaryOrange)
                                }
                                Text("QC Grade: \(selectedPoint.grade.rawValue)")
                                    .font(FPTypography.tiny)
                                    .foregroundColor(Color.textSecondary)
                            }
                            .padding(12)
                            .background(Color.surfaceDark.opacity(0.9))
                            .cornerRadius(8)
                            .overlay(RoundedRectangle(cornerRadius: 8).stroke(Color.white.opacity(0.1), lineWidth: 1))
                            .offset(y: -100)
                        }
                    }
                }
                .fpCardStyle()
                
                // Body Measurements
                VStack(alignment: .leading, spacing: 16) {
                    Text("Measurements (cm)")
                        .font(FPTypography.h2)
                        .foregroundColor(Color.textPrimary)
                    
                    Chart {
                        BarMark(x: .value("Metric", "Waist"), y: .value("Value", 82.5))
                            .foregroundStyle(selectedMeasurement == "Waist" ? Color.primaryOrange : Color.infoBlue)
                        BarMark(x: .value("Metric", "Hip"), y: .value("Value", 98.0))
                            .foregroundStyle(selectedMeasurement == "Hip" ? Color.primaryOrange : Color.successGreen)
                        BarMark(x: .value("Metric", "Neck"), y: .value("Value", 38.0))
                            .foregroundStyle(selectedMeasurement == "Neck" ? Color.primaryOrange : Color.warningYellow)
                    }
                    .frame(height: 150)
                    .chartXSelection(value: $selectedMeasurement)
                    .chartXAxis {
                        AxisMarks { _ in AxisValueLabel().foregroundStyle(Color.textSecondary) }
                    }
                    .chartYAxis {
                        AxisMarks { _ in AxisGridLine().foregroundStyle(Color.border); AxisValueLabel().foregroundStyle(Color.textSecondary) }
                    }
                    .overlay {
                        if let selectedMeasurement {
                            let value: Double = {
                                switch selectedMeasurement {
                                case "Waist": return 82.5
                                case "Hip": return 98.0
                                case "Neck": return 38.0
                                default: return 0
                                }
                            }()
                            
                            VStack(spacing: 4) {
                                Text(selectedMeasurement)
                                    .font(FPTypography.tiny)
                                    .foregroundColor(Color.textMuted)
                                Text("\(value, specifier: "%.1f") cm")
                                    .font(FPTypography.bodyBold)
                                    .foregroundColor(.white)
                            }
                            .padding(8)
                            .background(Color.surfaceDark.opacity(0.9))
                            .cornerRadius(6)
                            .offset(y: -60)
                        }
                    }
                }
                .fpCardStyle()
                
                // Adherence
                VStack(alignment: .leading, spacing: 16) {
                    Text("Workout Adherence")
                        .font(FPTypography.h2)
                        .foregroundColor(Color.textPrimary)
                    
                    HStack(spacing: 12) {
                        AdherenceStat(title: "This Week", value: "85%", color: Color.successGreen)
                        AdherenceStat(title: "Last Week", value: "100%", color: Color.primaryOrange)
                        AdherenceStat(title: "Month", value: "92%", color: Color.infoBlue)
                    }
                }
                .fpCardStyle()
            }
            .padding(16)
        }
        .background(Color.amoledBlack.ignoresSafeArea())
        .navigationTitle("Progress")
        .navigationBarTitleDisplayMode(.inline)
    }
}

private struct AdherenceStat: View {
    let title: String
    let value: String
    let color: Color
    
    var body: some View {
        VStack(spacing: 8) {
            Text(value)
                .font(FPTypography.h1)
                .foregroundColor(color)
            Text(title)
                .font(FPTypography.caption)
                .foregroundColor(Color.textSecondary)
        }
        .frame(maxWidth: .infinity)
        .padding()
        .background(Color.surfaceDark)
        .cornerRadius(8)
    }
}

struct ProgressScreen_Previews: PreviewProvider {
    static var previews: some View {
        NavigationView {
            ProgressScreen()
        }
    }
}
