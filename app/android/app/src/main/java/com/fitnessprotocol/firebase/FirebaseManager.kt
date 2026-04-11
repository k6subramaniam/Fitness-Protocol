package com.fitnessprotocol.firebase

// Mocking Firebase SDK for compilation
class FirebaseManager {
    companion object {
        val shared = FirebaseManager()
    }

    fun logScanCompleted(grade: String, duration: Double, method: String) {
        println("Firebase Analytics: Logged scan_completed. Grade: $grade, Duration: $duration, Method: $method")
    }

    fun logCoachingInteraction(topic: String) {
        println("Firebase Analytics: Logged coaching_interaction. Topic: $topic")
    }

    fun logWorkoutCompleted(volume: Double, duration: Double) {
        println("Firebase Analytics: Logged workout_completed. Volume: $volume, Duration: $duration")
    }

    fun recordCrashlyticsError(error: Throwable) {
        println("Firebase Crashlytics: Recorded error - ${error.message}")
    }

    fun startPerformanceTrace(name: String): String {
        println("Firebase Performance: Started trace $name")
        return name
    }

    fun stopPerformanceTrace(trace: String) {
        println("Firebase Performance: Stopped trace $trace")
    }

    fun fetchRemoteConfig(completion: (Map<String, Any>) -> Unit) {
        println("Firebase Remote Config: Fetched config")
        completion(mapOf("enable_3d_scan" to true, "qc_strict_mode" to false))
    }
}
