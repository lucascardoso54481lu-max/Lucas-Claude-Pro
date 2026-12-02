package com.lucas.lpps3.feature.assistant

import java.io.File

enum class Dir { Up, Down, Left, Right }

/** Foco do painel por linhas (botões da resposta, sugestões, ferramentas); linhas vazias são puladas. */
data class FocusGrid(val rowSizes: List<Int>, val row: Int = rowSizes.indexOfFirst { it > 0 }.coerceAtLeast(0), val col: Int = 0) {
    fun move(d: Dir): FocusGrid = when (d) {
        Dir.Left -> copy(col = (col - 1).coerceAtLeast(0))
        Dir.Right -> copy(col = (col + 1).coerceAtMost((rowSizes.getOrElse(row) { 1 } - 1).coerceAtLeast(0)))
        Dir.Up -> next(-1)
        Dir.Down -> next(+1)
    }

    private fun next(step: Int): FocusGrid {
        var r = row + step
        while (r in rowSizes.indices && rowSizes[r] == 0) r += step
        if (r !in rowSizes.indices) return if (rowSizes.getOrElse(row) { 0 } == 0) copy(row = rowSizes.indexOfFirst { it > 0 }.coerceAtLeast(0)) else this
        return copy(row = r, col = col.coerceAtMost(rowSizes[r] - 1))
    }

    /** Com linhas novas (outra resposta), mantém a posição se ainda couber. */
    fun withRows(sizes: List<Int>): FocusGrid {
        val r = if (row in sizes.indices && sizes[row] > 0) row else sizes.indexOfFirst { it > 0 }.coerceAtLeast(0)
        return FocusGrid(sizes, r, col.coerceAtMost((sizes.getOrElse(r) { 1 } - 1).coerceAtLeast(0)))
    }
}

/** Teclado virtual navegável pelo D-pad. */
data class Keyboard(val text: String = "", val focus: FocusGrid = FocusGrid(rows.map { it.size })) {
    fun press(key: String): Keyboard = when (key) {
        SPACE -> copy(text = (text + " ").take(MAX))
        DELETE -> copy(text = text.dropLast(1))
        SEND -> this
        else -> copy(text = (text + key).take(MAX))
    }

    fun move(d: Dir) = copy(focus = focus.move(d))
    val focusedKey: String get() = rows[focus.row][focus.col]

    companion object {
        const val SPACE = "Espaço"
        const val DELETE = "Apagar"
        const val SEND = "Enviar"
        private const val MAX = 120
        val rows: List<List<String>> = listOf(
            "1234567890".map { it.toString() },
            "QWERTYUIOP".map { it.toString() },
            "ASDFGHJKLÇ".map { it.toString() },
            "ZXCVBNM,.?".map { it.toString() },
            listOf(SPACE, DELETE, SEND),
        )
    }
}

data class ChatMessage(val fromUser: Boolean, val text: String, val at: Long)

/** Histórico da conversa num arquivo local (uma mensagem por linha). */
class AssistantHistory(private val dir: File) {
    private val file get() = File(dir, "assistant-history.tsv")

    fun load(): List<ChatMessage> = runCatching {
        file.readLines().mapNotNull { line ->
            val p = line.split('\t', limit = 3)
            if (p.size < 3) null else ChatMessage(p[0] == "u", p[2].replace("\\n", "\n"), p[1].toLongOrNull() ?: 0)
        }
    }.getOrDefault(emptyList())

    fun append(m: ChatMessage) {
        dir.mkdirs()
        val all = (load() + m).takeLast(MAX)
        file.writeText(all.joinToString("") { "${if (it.fromUser) "u" else "a"}\t${it.at}\t${it.text.replace("\n", "\\n").replace('\t', ' ')}\n" })
    }

    fun clear() { file.delete() }

    private companion object { const val MAX = 200 }
}
