package com.fitnessprotocol.ui.navigation

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp
import androidx.navigation.NavController
import androidx.navigation.NavHostController
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.currentBackStackEntryAsState
import androidx.navigation.compose.rememberNavController
import com.fitnessprotocol.ui.screens.*
import com.fitnessprotocol.ui.theme.*

@Composable
fun MainNavigation() {
    val navController = rememberNavController()
    val navBackStackEntry by navController.currentBackStackEntryAsState()
    val currentRoute = navBackStackEntry?.destination?.route
    
    // Hide bottom bar on onboarding
    val showBottomBar = currentRoute != "onboarding"

    Scaffold(
        bottomBar = { if (showBottomBar) BottomNavigationBar(navController) },
        containerColor = AmoledBlack
    ) { innerPadding ->
        NavHost(
            navController = navController,
            startDestination = "onboarding", // Start with onboarding
            modifier = Modifier.padding(innerPadding)
        ) {
            composable("onboarding") { OnboardingScreen(navController) }
            composable("home") { HomeScreen(navController) }
            composable("workout") { WorkoutScreen() }
            composable("scan") { BodyScanScreen(navController) }
            composable("nutrition") { NutritionScreen() }
            composable("settings") { SettingsScreen() }
            
            // Sub-screens
            composable("coach") { CoachScreen() }
            composable("progress") { ProgressScreen() }
        }
    }
}

@Composable
fun BottomNavigationBar(navController: NavController) {
    val items = listOf(
        BottomNavItem("Home", "home", Icons.Default.Home),
        BottomNavItem("Workout", "workout", Icons.Default.FitnessCenter),
        BottomNavItem("Scan", "scan", Icons.Default.CameraAlt, isProminent = true),
        BottomNavItem("Nutrition", "nutrition", Icons.Default.Restaurant),
        BottomNavItem("Settings", "settings", Icons.Default.Settings)
    )

    val navBackStackEntry by navController.currentBackStackEntryAsState()
    val currentRoute = navBackStackEntry?.destination?.route

    NavigationBar(
        containerColor = CardBackground,
        contentColor = TextPrimary,
        tonalElevation = 0.dp
    ) {
        items.forEach { item ->
            if (item.isProminent) {
                NavigationBarItem(
                    icon = {
                        Box(
                            modifier = Modifier
                                .size(48.dp)
                                .background(PrimaryGradient, CircleShape),
                            contentAlignment = Alignment.Center
                        ) {
                            Icon(item.icon, contentDescription = item.title, tint = Color.White)
                        }
                    },
                    label = { Text(item.title, style = FPTypography.labelSmall) },
                    selected = currentRoute == item.route,
                    onClick = {
                        navController.navigate(item.route) {
                            popUpTo(navController.graph.startDestinationId) { saveState = true }
                            launchSingleTop = true
                            restoreState = true
                        }
                    },
                    colors = NavigationBarItemDefaults.colors(
                        selectedIconColor = Color.White,
                        unselectedIconColor = TextSecondary,
                        indicatorColor = Color.Transparent
                    )
                )
            } else {
                NavigationBarItem(
                    icon = { Icon(item.icon, contentDescription = item.title) },
                    label = { Text(item.title, style = FPTypography.labelSmall) },
                    selected = currentRoute == item.route,
                    onClick = {
                        navController.navigate(item.route) {
                            popUpTo(navController.graph.startDestinationId) { saveState = true }
                            launchSingleTop = true
                            restoreState = true
                        }
                    },
                    colors = NavigationBarItemDefaults.colors(
                        selectedIconColor = PrimaryOrange,
                        unselectedIconColor = TextSecondary,
                        selectedTextColor = PrimaryOrange,
                        unselectedTextColor = TextSecondary,
                        indicatorColor = Color.Transparent
                    )
                )
            }
        }
    }
}

data class BottomNavItem(val title: String, val route: String, val icon: androidx.compose.ui.graphics.vector.ImageVector, val isProminent: Boolean = false)
