package com.lucas.lpps3.assistant

import android.content.Context
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.lucas.lpps3.core.input.model.LauncherAction
import com.lucas.lpps3.feature.assistant.Assistant
import com.lucas.lpps3.feature.assistant.AssistantAction
import com.lucas.lpps3.feature.assistant.AssistantHistory
import com.lucas.lpps3.feature.assistant.ChatMessage
import com.lucas.lpps3.feature.assistant.Dir
import com.lucas.lpps3.feature.assistant.FocusGrid
import com.lucas.lpps3.feature.assistant.Keyboard
import dagger.hilt.android.lifecycle.HiltViewModel
import dagger.hilt.android.qualifiers.ApplicationContext
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.flow.MutableSharedFlow
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharedFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import java.io.File
import javax.inject.Inject

/** Botões fixos da última linha do painel. */
enum class PanelTool(val label: String) { Type("⌨ Digitar"), Voice("🎤 Falar"), Clear("Apagar histórico"), Close("Fechar") }

data class AssistantUi(
    val messages: List<ChatMessage> = emptyList(),
    val actions: List<AssistantAction> = emptyList(),
    val thinking: Boolean = false,
    val keyboard: Keyboard? = null,
    val grid: FocusGrid = FocusGrid(listOf(0, Assistant.suggestions.size, PanelTool.entries.size)),
)

sealed interface AssistantEvent {
    data class Run(val action: AssistantAction) : AssistantEvent
    data object Voice : AssistantEvent
    data object Close : AssistantEvent
}

/** Painel do assistente: conversa, botões e teclado, tudo pelo controle. */
@HiltViewModel
class AssistantViewModel @Inject constructor(
    @ApplicationContext private val context: Context,
    tools: AppAssistantTools,
    active: com.lucas.lpps3.core.profile.ActiveProfile,
) : ViewModel() {
    private val assistant = Assistant(tools)

    /** Conversa de cada usuário (o primeiro continua no arquivo antigo). */
    private fun historyFor(id: String) = AssistantHistory(
        if (id == com.lucas.lpps3.core.profile.ActiveProfile.DEFAULT_ID) File(context.filesDir, "assistant") else File(context.filesDir, "assistant/$id"),
    )
    @Volatile private var history = historyFor(active.id.value)

    private val _ui = MutableStateFlow(AssistantUi())
    val ui: StateFlow<AssistantUi> = _ui
    private val _events = MutableSharedFlow<AssistantEvent>(extraBufferCapacity = 8)
    val events: SharedFlow<AssistantEvent> = _events

    init {
        // Trocou de usuário: mostra a conversa dele.
        viewModelScope.launch {
            active.id.collect { id ->
                history = historyFor(id)
                val old = withContext(Dispatchers.IO) { history.load() }
                _ui.value = AssistantUi(messages = old)
            }
        }
    }

    private fun rows(actions: List<AssistantAction>) = listOf(actions.size, Assistant.suggestions.size, PanelTool.entries.size)

    fun ask(text: String) {
        val q = text.trim()
        if (q.isEmpty() || _ui.value.thinking) return
        val userMsg = ChatMessage(true, q, System.currentTimeMillis())
        _ui.value = _ui.value.copy(messages = _ui.value.messages + userMsg, thinking = true, keyboard = null)
        viewModelScope.launch {
            val reply = runCatching { assistant.answer(q) }.getOrElse {
                com.lucas.lpps3.feature.assistant.Reply("Deu um erro ao consultar o app. Tente de novo.")
            }
            val botMsg = ChatMessage(false, reply.text, System.currentTimeMillis())
            withContext(Dispatchers.IO) { history.append(userMsg); history.append(botMsg) }
            val ui = _ui.value
            // Foco vai para o primeiro botão da resposta (se houver), senão fica nas sugestões.
            val grid = ui.grid.withRows(rows(reply.actions)).let { if (reply.actions.isNotEmpty()) it.copy(row = 0, col = 0) else it }
            _ui.value = ui.copy(messages = ui.messages + botMsg, actions = reply.actions, thinking = false, grid = grid)
        }
    }

    fun clearHistory() {
        viewModelScope.launch(Dispatchers.IO) { history.clear() }
        _ui.value = _ui.value.copy(messages = emptyList(), actions = emptyList(), grid = _ui.value.grid.withRows(rows(emptyList())))
    }

    fun openKeyboard() { _ui.value = _ui.value.copy(keyboard = Keyboard()) }

    fun tap(row: Int, col: Int) {
        _ui.value = _ui.value.copy(grid = _ui.value.grid.copy(row = row, col = col))
        activate()
    }

    fun tapKey(key: String) {
        val k = _ui.value.keyboard ?: return
        if (key == Keyboard.SEND) ask(k.text) else _ui.value = _ui.value.copy(keyboard = k.press(key))
    }

    /** Ações do controle enquanto o painel está aberto. */
    fun onAction(a: LauncherAction) {
        val ui = _ui.value
        val k = ui.keyboard
        if (a == LauncherAction.Voice) { _events.tryEmit(AssistantEvent.Voice); return }
        if (k != null) {
            when (a) {
                LauncherAction.Up -> _ui.value = ui.copy(keyboard = k.move(Dir.Up))
                LauncherAction.Down -> _ui.value = ui.copy(keyboard = k.move(Dir.Down))
                LauncherAction.Left -> _ui.value = ui.copy(keyboard = k.move(Dir.Left))
                LauncherAction.Right -> _ui.value = ui.copy(keyboard = k.move(Dir.Right))
                LauncherAction.Confirm -> tapKey(k.focusedKey)
                LauncherAction.Options -> ask(k.text)
                LauncherAction.Back -> _ui.value = ui.copy(keyboard = null)
                else -> Unit
            }
            return
        }
        when (a) {
            LauncherAction.Up -> _ui.value = ui.copy(grid = ui.grid.move(Dir.Up))
            LauncherAction.Down -> _ui.value = ui.copy(grid = ui.grid.move(Dir.Down))
            LauncherAction.Left -> _ui.value = ui.copy(grid = ui.grid.move(Dir.Left))
            LauncherAction.Right -> _ui.value = ui.copy(grid = ui.grid.move(Dir.Right))
            LauncherAction.Confirm -> activate()
            LauncherAction.Back, LauncherAction.Assistant, LauncherAction.Options -> _events.tryEmit(AssistantEvent.Close)
            LauncherAction.Search -> openKeyboard()
            else -> Unit
        }
    }

    private fun activate() {
        val ui = _ui.value
        when (ui.grid.row) {
            0 -> ui.actions.getOrNull(ui.grid.col)?.let { _events.tryEmit(AssistantEvent.Run(it)) }
            1 -> Assistant.suggestions.getOrNull(ui.grid.col)?.let(::ask)
            2 -> when (PanelTool.entries.getOrNull(ui.grid.col)) {
                PanelTool.Type -> openKeyboard()
                PanelTool.Voice -> _events.tryEmit(AssistantEvent.Voice)
                PanelTool.Clear -> clearHistory()
                PanelTool.Close -> _events.tryEmit(AssistantEvent.Close)
                null -> Unit
            }
        }
    }
}
