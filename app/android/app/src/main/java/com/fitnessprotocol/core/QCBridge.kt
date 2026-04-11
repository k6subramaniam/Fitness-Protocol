package com.fitnessprotocol.core

import com.fitnessprotocol.models.QCGrade
import com.fitnessprotocol.models.QCSummary

class QCBridge {
    // JNI bindings for the C++ core/qc engine
    external fun computeGrade(metersJson: String): String
    external fun runOrchestrator(frameDataPtr: Long): String
    
    companion object {
        init {
            try {
                System.loadLibrary("qc_engine")
            } catch (e: UnsatisfiedLinkError) {
                // Fallback for Compose Previews or environments without the .so
                println("Warning: Could not load qc_engine native library.")
            }
        }
    }
    
    // Helper to parse JSON from JNI into QCSummary (stubbed for UI dev)
    fun getMockSummary(): QCSummary {
        return QCSummary(
            grade = QCGrade.A,
            meters = listOf(
                com.fitnessprotocol.models.MeterResult(name = "Framing", score = 100.0, status = com.fitnessprotocol.models.MeterStatus.OK),
                com.fitnessprotocol.models.MeterResult(name = "Lighting", score = 90.0, status = com.fitnessprotocol.models.MeterStatus.OK),
                com.fitnessprotocol.models.MeterResult(name = "Sharpness", score = 95.0, status = com.fitnessprotocol.models.MeterStatus.OK),
                com.fitnessprotocol.models.MeterResult(name = "Motion", score = 100.0, status = com.fitnessprotocol.models.MeterStatus.OK),
                com.fitnessprotocol.models.MeterResult(name = "Occlusion", score = 100.0, status = com.fitnessprotocol.models.MeterStatus.OK),
                com.fitnessprotocol.models.MeterResult(name = "Distance", score = 98.0, status = com.fitnessprotocol.models.MeterStatus.OK),
                com.fitnessprotocol.models.MeterResult(name = "Breath", score = 95.0, status = com.fitnessprotocol.models.MeterStatus.OK)
            )
        )
    }
}
