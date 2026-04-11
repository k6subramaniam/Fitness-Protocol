package com.fitnessprotocol.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.ArrowUpward
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import androidx.lifecycle.viewmodel.compose.viewModel
import com.fitnessprotocol.ui.theme.*
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import java.util.UUID

data class ChatMessage(val id: UUID = UUID.randomUUID(), val text: String, val isUser: Boolean)

class CoachViewModel : ViewModel() {
    var messages = mutableStateListOf(
        ChatMessage(text = "BF 14.5% (90% CI 13.2–15.8), QC A; Scale LiDAR.\n\nYour body fat is estimated at 14.5%. To continue leaning out, consider a slight caloric deficit of 200 kcal/day while maintaining protein intake.", isUser = false)
    )
    var inputText by mutableStateOf("")
    var isTriageTriggered by mutableStateOf(false)

    private val redFlags = listOf("chest pain", "syncope", "injury", "eating disorder", "pregnancy", "edema", "faint", "pass out", "hurt")

    fun sendMessage() {
        val text = inputText.trim()
        if (text.isEmpty()) return

        messages.add(ChatMessage(text = text, isUser = true))
        inputText = ""

        val lowerText = text.lowercase()
        val triggers = redFlags.filter { lowerText.contains(it) }

        if (triggers.isNotEmpty()) {
            isTriageTriggered = true
            viewModelScope.launch {
                delay(500)
                messages.add(ChatMessage(text = "I noticed you mentioned something that might require medical attention. As an AI, I cannot provide medical advice. Please consult with a healthcare professional or doctor immediately regarding these symptoms.", isUser = false))
            }
        } else {
            viewModelScope.launch {
                delay(1000)
                messages.add(ChatMessage(text = "Got it. Let's adjust your macros slightly to prioritize recovery. Increase your carbs by 30g on workout days.", isUser = false))
            }
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun CoachScreen(viewModel: CoachViewModel = viewModel()) {
    val listState = rememberLazyListState()

    LaunchedEffect(viewModel.messages.size) {
        if (viewModel.messages.isNotEmpty()) {
            listState.animateScrollToItem(viewModel.messages.size - 1)
        }
    }

    Column(modifier = Modifier.fillMaxSize().background(AmoledBlack)) {
        // Chat Area
        LazyColumn(
            state = listState,
            modifier = Modifier.weight(1f).padding(horizontal = 16.dp),
            contentPadding = PaddingValues(vertical = 16.dp),
            verticalArrangement = Arrangement.spacedBy(16.dp)
        ) {
            items(viewModel.messages) { message ->
                MessageBubble(message)
            }
        }

        // Input Area
        Divider(color = Border)
        Row(
            modifier = Modifier.fillMaxWidth().background(CardBackground).padding(16.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            OutlinedTextField(
                value = viewModel.inputText,
                onValueChange = { viewModel.inputText = it },
                placeholder = { Text("Ask Dr. Chen...", color = TextMuted) },
                modifier = Modifier.weight(1f),
                enabled = !viewModel.isTriageTriggered,
                shape = RoundedCornerShape(20.dp),
                colors = TextFieldDefaults.outlinedTextFieldColors(
                    containerColor = SurfaceDark,
                    unfocusedBorderColor = Color.Transparent,
                    focusedBorderColor = Color.Transparent,
                    disabledContainerColor = SurfaceDark
                )
            )
            IconButton(
                onClick = { viewModel.sendMessage() },
                enabled = viewModel.inputText.isNotBlank() && !viewModel.isTriageTriggered
            ) {
                Icon(
                    Icons.Default.ArrowUpward,
                    contentDescription = "Send",
                    tint = if (viewModel.inputText.isNotBlank() && !viewModel.isTriageTriggered) PrimaryOrange else TextMuted,
                    modifier = Modifier.size(32.dp)
                )
            }
        }
        Spacer(modifier = Modifier.height(80.dp)) // Bottom Nav padding
    }
}

@Composable
private fun MessageBubble(message: ChatMessage) {
    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = if (message.isUser) Arrangement.End else Arrangement.Start) {
        Box(
            modifier = Modifier
                .fillMaxWidth(0.8f)
                .background(if (message.isUser) CardBackground else SurfaceDark, RoundedCornerShape(16.dp))
                .border(1.dp, if (message.isUser) Border else Color.Transparent, RoundedCornerShape(16.dp))
                .padding(12.dp)
        ) {
            Text(message.text, style = FPTypography.bodyLarge, color = TextPrimary)
        }
    }
}
