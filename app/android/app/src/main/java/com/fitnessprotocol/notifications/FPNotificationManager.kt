package com.fitnessprotocol.notifications

import android.app.AlarmManager
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.os.Build
import java.util.Calendar

class FPNotificationManager(private val context: Context) {

    companion object {
        const val CHANNEL_ID_WORKOUT = "workout_reminders"
        const val CHANNEL_ID_MEALS = "meal_prompts"
        const val CHANNEL_ID_READINESS = "readiness_summaries"
    }

    init {
        createNotificationChannels()
    }

    private fun createNotificationChannels() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val notificationManager = context.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager

            val workoutChannel = NotificationChannel(
                CHANNEL_ID_WORKOUT,
                "Workout Reminders",
                NotificationManager.IMPORTANCE_HIGH
            ).apply { description = "Reminders for scheduled training sessions" }

            val mealsChannel = NotificationChannel(
                CHANNEL_ID_MEALS,
                "Meal Prompts",
                NotificationManager.IMPORTANCE_DEFAULT
            ).apply { description = "Reminders to log your meals" }

            val readinessChannel = NotificationChannel(
                CHANNEL_ID_READINESS,
                "Readiness Summaries",
                NotificationManager.IMPORTANCE_DEFAULT
            ).apply { description = "Daily readiness score updates" }

            notificationManager.createNotificationChannels(listOf(workoutChannel, mealsChannel, readinessChannel))
        }
    }

    fun scheduleWorkoutReminder(hour: Int, minute: Int) {
        scheduleRepeatingNotification(
            id = 1001,
            channelId = CHANNEL_ID_WORKOUT,
            title = "Workout Time",
            message = "It's time for your scheduled training session. Let's get after it!",
            hour = hour,
            minute = minute
        )
    }

    fun scheduleMealPrompt(id: Int, hour: Int, minute: Int, mealName: String) {
        scheduleRepeatingNotification(
            id = id,
            channelId = CHANNEL_ID_MEALS,
            title = "Log Your Meal",
            message = "Don't forget to log your $mealName to stay on track with your macros.",
            hour = hour,
            minute = minute
        )
    }

    fun scheduleReadinessSummary(hour: Int, minute: Int) {
        scheduleRepeatingNotification(
            id = 1002,
            channelId = CHANNEL_ID_READINESS,
            title = "Daily Readiness Score",
            message = "Your readiness score has been calculated. Check the app to see if you should push hard or deload today.",
            hour = hour,
            minute = minute
        )
    }

    private fun scheduleRepeatingNotification(id: Int, channelId: String, title: String, message: String, hour: Int, minute: Int) {
        val alarmManager = context.getSystemService(Context.ALARM_SERVICE) as AlarmManager
        val intent = Intent(context, NotificationPublisher::class.java).apply {
            putExtra(NotificationPublisher.EXTRA_NOTIFICATION_ID, id)
            putExtra(NotificationPublisher.EXTRA_CHANNEL_ID, channelId)
            putExtra(NotificationPublisher.EXTRA_TITLE, title)
            putExtra(NotificationPublisher.EXTRA_MESSAGE, message)
        }

        val pendingIntent = PendingIntent.getBroadcast(
            context,
            id,
            intent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )

        val calendar = Calendar.getInstance().apply {
            timeInMillis = System.currentTimeMillis()
            set(Calendar.HOUR_OF_DAY, hour)
            set(Calendar.MINUTE, minute)
            set(Calendar.SECOND, 0)
            if (timeInMillis <= System.currentTimeMillis()) {
                add(Calendar.DAY_OF_MONTH, 1)
            }
        }

        alarmManager.setRepeating(
            AlarmManager.RTC_WAKEUP,
            calendar.timeInMillis,
            AlarmManager.INTERVAL_DAY,
            pendingIntent
        )
    }

    fun cancelAllNotifications() {
        val alarmManager = context.getSystemService(Context.ALARM_SERVICE) as AlarmManager
        val intent = Intent(context, NotificationPublisher::class.java)
        
        // Cancel known IDs
        val idsToCancel = listOf(1001, 1002, 2001, 2002, 2003) // Assuming meal IDs are 200x
        for (id in idsToCancel) {
            val pendingIntent = PendingIntent.getBroadcast(
                context,
                id,
                intent,
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
            )
            alarmManager.cancel(pendingIntent)
        }
    }
}
