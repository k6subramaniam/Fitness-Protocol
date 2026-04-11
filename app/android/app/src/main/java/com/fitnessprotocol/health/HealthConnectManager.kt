package com.fitnessprotocol.health

import android.content.Context
import androidx.health.connect.client.HealthConnectClient
import androidx.health.connect.client.permission.HealthPermission
import androidx.health.connect.client.records.HeartRateVariabilityRmssdRecord
import androidx.health.connect.client.records.RestingHeartRateRecord
import androidx.health.connect.client.records.SleepSessionRecord
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow

class HealthConnectManager(private val context: Context) {
    private val healthConnectClient by lazy { HealthConnectClient.getOrCreate(context) }
    
    private val _readinessScore = MutableStateFlow(0.0)
    val readinessScore: StateFlow<Double> = _readinessScore.asStateFlow()
    
    private val _isDeloadRecommended = MutableStateFlow(false)
    val isDeloadRecommended: StateFlow<Boolean> = _isDeloadRecommended.asStateFlow()

    val permissions = setOf(
        HealthPermission.getReadPermission(SleepSessionRecord::class),
        HealthPermission.getReadPermission(HeartRateVariabilityRmssdRecord::class),
        HealthPermission.getReadPermission(RestingHeartRateRecord::class)
    )

    suspend fun checkPermissionsAndFetchData() {
        val granted = healthConnectClient.permissionController.getGrantedPermissions()
        if (granted.containsAll(permissions)) {
            fetchReadinessData()
        }
    }

    private suspend fun fetchReadinessData() {
        // In a real app, these would be ReadRecordsRequests to Health Connect.
        // For this implementation, we simulate the fetch and compute the score.
        
        val mockSleepHours = 6.5
        val mockHRV = 45.0 // ms
        val mockRHR = 62.0 // bpm
        
        computeReadiness(mockSleepHours, mockHRV, mockRHR)
    }

    private fun computeReadiness(sleepHours: Double, hrv: Double, rhr: Double) {
        // Algorithm:
        // Sleep: 8 hours = 100%. Weight = 40%
        // HRV: Baseline 60ms = 100%. Weight = 40%
        // RHR: Baseline 60bpm = 100%. Weight = 20%
        
        val sleepScore = Math.min(100.0, (sleepHours / 8.0) * 100.0)
        val hrvScore = Math.min(100.0, (hrv / 60.0) * 100.0)
        val rhrScore = Math.max(0.0, 100.0 - (rhr - 60.0))
        
        val totalScore = (sleepScore * 0.4) + (hrvScore * 0.4) + (rhrScore * 0.2)
        
        _readinessScore.value = totalScore
        _isDeloadRecommended.value = totalScore < 60.0
    }
}
