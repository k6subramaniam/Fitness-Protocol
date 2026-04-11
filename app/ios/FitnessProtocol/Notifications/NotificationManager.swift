import Foundation
import UserNotifications

public class NotificationManager: NSObject, UNUserNotificationCenterDelegate {
    public static let shared = NotificationManager()
    
    private override init() {
        super.init()
        UNUserNotificationCenter.current().delegate = self
    }
    
    public func requestAuthorization(completion: @escaping (Bool, Error?) -> Void) {
        let options: UNAuthorizationOptions = [.alert, .sound, .badge]
        UNUserNotificationCenter.current().requestAuthorization(options: options) { granted, error in
            completion(granted, error)
        }
    }
    
    public func scheduleWorkoutReminder(at hour: Int, minute: Int) {
        let content = UNMutableNotificationContent()
        content.title = "Workout Time"
        content.body = "It's time for your scheduled training session. Let's get after it!"
        content.sound = .default
        
        var dateComponents = DateComponents()
        dateComponents.hour = hour
        dateComponents.minute = minute
        
        let trigger = UNCalendarNotificationTrigger(dateMatching: dateComponents, repeats: true)
        let request = UNNotificationRequest(identifier: "workout_reminder", content: content, trigger: trigger)
        
        UNUserNotificationCenter.current().add(request) { error in
            if let error = error {
                print("Error scheduling workout reminder: \(error.localizedDescription)")
            }
        }
    }
    
    public func scheduleMealPrompt(at hour: Int, minute: Int, mealName: String) {
        let content = UNMutableNotificationContent()
        content.title = "Log Your Meal"
        content.body = "Don't forget to log your \(mealName) to stay on track with your macros."
        content.sound = .default
        
        var dateComponents = DateComponents()
        dateComponents.hour = hour
        dateComponents.minute = minute
        
        let trigger = UNCalendarNotificationTrigger(dateMatching: dateComponents, repeats: true)
        let request = UNNotificationRequest(identifier: "meal_prompt_\(mealName.lowercased())", content: content, trigger: trigger)
        
        UNUserNotificationCenter.current().add(request) { error in
            if let error = error {
                print("Error scheduling meal prompt: \(error.localizedDescription)")
            }
        }
    }
    
    public func scheduleReadinessSummary(at hour: Int, minute: Int) {
        let content = UNMutableNotificationContent()
        content.title = "Daily Readiness Score"
        content.body = "Your readiness score has been calculated. Check the app to see if you should push hard or deload today."
        content.sound = .default
        
        var dateComponents = DateComponents()
        dateComponents.hour = hour
        dateComponents.minute = minute
        
        let trigger = UNCalendarNotificationTrigger(dateMatching: dateComponents, repeats: true)
        let request = UNNotificationRequest(identifier: "readiness_summary", content: content, trigger: trigger)
        
        UNUserNotificationCenter.current().add(request) { error in
            if let error = error {
                print("Error scheduling readiness summary: \(error.localizedDescription)")
            }
        }
    }
    
    public func cancelAllNotifications() {
        UNUserNotificationCenter.current().removeAllPendingNotificationRequests()
    }
    
    // MARK: - UNUserNotificationCenterDelegate
    public func userNotificationCenter(_ center: UNUserNotificationCenter, willPresent notification: UNNotification, withCompletionHandler completionHandler: @escaping (UNNotificationPresentationOptions) -> Void) {
        completionHandler([.banner, .sound])
    }
}
