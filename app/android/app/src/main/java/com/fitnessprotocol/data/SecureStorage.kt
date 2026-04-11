package com.fitnessprotocol.data

import android.content.Context
import androidx.security.crypto.EncryptedSharedPreferences
import androidx.security.crypto.MasterKey
import org.json.JSONObject

class SecureStorage(context: Context) {
    private val masterKey = MasterKey.Builder(context)
        .setKeyScheme(MasterKey.KeyScheme.AES256_GCM)
        .build()

    private val sharedPreferences = EncryptedSharedPreferences.create(
        context,
        "fitness_protocol_secure_prefs",
        masterKey,
        EncryptedSharedPreferences.PrefKeyEncryptionScheme.AES256_SIV,
        EncryptedSharedPreferences.PrefValueEncryptionScheme.AES256_GCM
    )

    fun saveData(key: String, data: String) {
        sharedPreferences.edit().putString(key, data).apply()
    }

    fun loadData(key: String): String? {
        return sharedPreferences.getString(key, null)
    }

    fun deleteData(key: String) {
        sharedPreferences.edit().remove(key).apply()
    }

    fun exportAllData(): String {
        // GDPR Export
        val exportJson = JSONObject().apply {
            put("profile", "mock_profile_data")
            put("scans", "mock_scans_data")
            put("sessions", "mock_sessions_data")
        }
        return exportJson.toString(4)
    }

    fun deleteAllData() {
        // GDPR Deletion
        sharedPreferences.edit().clear().apply()
    }
}
