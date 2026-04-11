package com.fitnessprotocol

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.core.view.WindowCompat
import com.fitnessprotocol.ui.navigation.MainNavigation
import com.fitnessprotocol.ui.theme.FitnessProtocolTheme

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        
        // Edge-to-edge display
        WindowCompat.setDecorFitsSystemWindows(window, false)
        
        setContent {
            FitnessProtocolTheme {
                MainNavigation()
            }
        }
    }
}
