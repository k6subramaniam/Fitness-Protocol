package com.fitnessprotocol.models

import java.util.UUID
import java.util.Date

enum class QCGrade { A, B, C, D }

enum class AdherenceStatus { COMPLETED, PLANNED, REST }

data class AdherenceDay(
    val id: UUID = UUID.randomUUID(),
    val date: Date,
    val status: AdherenceStatus
)

enum class MeterStatus { OK, WARN, FAIL }

data class MeterResult(
    val id: UUID = UUID.randomUUID(),
    val name: String,
    val score: Double,
    val status: MeterStatus
)

data class QCSummary(
    val grade: QCGrade,
    val meters: List<MeterResult>
)

data class InferenceResult(
    val bfEstimate: Double,
    val ciLower: Double,
    val ciUpper: Double,
    val grade: QCGrade,
    val method: String,
    val scaleSource: String,
    val fatMassKg: Double,
    val ffmKg: Double,
    val waistCm: Double,
    val hipCm: Double,
    val whr: Double,
    val coachingText: String
)

data class CalibrationMapping(
    val dxaBfPct: Double,
    val aiBfPct: Double,
    val offset: Double,
    val qcAtCalibration: QCGrade,
    val scaleLockedAtCal: Boolean,
    val createdAt: String
)
