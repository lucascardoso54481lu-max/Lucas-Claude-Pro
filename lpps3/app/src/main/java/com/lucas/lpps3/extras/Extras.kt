package com.lucas.lpps3.extras

import java.io.File
import java.io.InputStream
import java.io.OutputStream
import java.text.Normalizer
import java.util.zip.ZipEntry
import java.util.zip.ZipInputStream
import java.util.zip.ZipOutputStream

/** Um jogo visto pelo usuário atual (para estatísticas e ordem). */
data class StatGame(val title: String, val systemName: String, val playTimeMs: Long, val lastPlayedAt: Long?, val addedAt: Long)

/** Estatísticas do usuário: tempo total, mais jogado, último e os 5 mais jogados. */
object Stats {
    fun duration(ms: Long): String {
        val min = ms / 60_000
        return when {
            min < 1 -> "menos de 1 min"
            min < 60 -> "$min min"
            min % 60 == 0L -> "${min / 60} h"
            else -> "${min / 60} h ${min % 60} min"
        }
    }

    private fun played(games: List<StatGame>) = games.filter { it.playTimeMs > 0 }

    /** Linha curta para o item do usuário: "6 h 10 min jogados em 2 jogos". */
    fun subtitle(games: List<StatGame>): String {
        val p = played(games)
        if (p.isEmpty()) return "Ainda não jogou nada"
        return "${duration(p.sumOf { it.playTimeMs })} jogados em ${p.size} ${if (p.size == 1) "jogo" else "jogos"}"
    }

    fun lines(name: String, games: List<StatGame>): List<String> {
        val p = played(games)
        if (p.isEmpty()) return listOf("$name ainda não jogou nada.")
        val top = p.sortedByDescending { it.playTimeMs }
        return buildList {
            add("$name: ${subtitle(games)}")
            add("Mais jogado: ${top.first().title} (${duration(top.first().playTimeMs)})")
            games.filter { it.lastPlayedAt != null }.maxByOrNull { it.lastPlayedAt!! }?.let { add("Último jogado: ${it.title}") }
            add("Os mais jogados:")
            top.take(5).forEachIndexed { i, g -> add("${i + 1}. ${g.title} — ${duration(g.playTimeMs)}") }
        }
    }
}

/** Ordem da lista de jogos. */
enum class GameSort(val label: String) {
    Name("Nome (A a Z)"),
    MostPlayed("Mais jogados"),
    Newest("Adicionados por último");

    fun next(): GameSort = entries[(ordinal + 1) % entries.size]

    /** [name] = chave de ordenação por nome; [playTime] e [added] = tempo jogado e quando entrou na biblioteca. */
    fun <T> apply(list: List<T>, name: (T) -> String, playTime: (T) -> Long, added: (T) -> Long): List<T> = when (this) {
        Name -> list.sortedBy(name)
        MostPlayed -> list.sortedWith(compareByDescending(playTime).thenBy(name))
        Newest -> list.sortedWith(compareByDescending(added).thenBy(name))
    }
}

/** Busca por texto: todas as palavras, sem acento e sem diferenciar maiúsculas. */
object Search {
    fun normalize(s: String) =
        Normalizer.normalize(s.lowercase(), Normalizer.Form.NFD).replace(Regex("\\p{M}+"), "").replace(Regex("[^a-z0-9]+"), " ").trim()

    fun matches(title: String, query: String): Boolean {
        val words = normalize(query).split(' ').filter { it.isNotEmpty() }
        if (words.isEmpty()) return false
        val t = " " + normalize(title) + " "
        return words.all { t.contains(" $it") }
    }
}

/** Filtros de tela do motor embutido. */
enum class ScreenFilter(val label: String) {
    None("Normal"), Crt("TV antiga (CRT)"), Lcd("Tela de portátil (LCD)"), Sharp("Nítido"), Smooth("Suave");
}

object ScreenFilters {
    fun encode(m: Map<String, ScreenFilter>) = m.entries.joinToString(";") { "${it.key}=${it.value.name}" }

    fun decode(s: String): Map<String, ScreenFilter> = s.split(';').mapNotNull { part ->
        val kv = part.split('=')
        if (kv.size != 2 || kv[0].isBlank()) null else ScreenFilter.entries.firstOrNull { it.name == kv[1] }?.let { kv[0] to it }
    }.toMap()
}

enum class BatteryMode(val label: String) { Off("Desligada"), Auto("Automática (bateria em 20% ou menos)"), Always("Sempre ligada") }

/** Economia de bateria: quando vale (no automático, só fora da tomada e com 20% ou menos). */
object BatterySaver {
    const val LOW = 20
    fun active(mode: BatteryMode, percent: Int?, charging: Boolean): Boolean = when (mode) {
        BatteryMode.Off -> false
        BatteryMode.Always -> true
        BatteryMode.Auto -> !charging && percent != null && percent <= LOW
    }
}

/**
 * Pacote dos saves (salvamentos, estados e "continuar de onde parou" de todos os usuários) num .zip,
 * para guardar no Google Drive pelo seletor do Android e voltar em outro celular.
 */
object SavesArchive {
    /** Pastas (dentro de files/) que entram no pacote. */
    private val ROOTS = listOf("saves", "states", "resume", "profiles")

    private fun allowed(path: String): Boolean {
        val p = path.replace('\\', '/')
        if (p.startsWith("/") || p.split('/').any { it == ".." }) return false
        val first = p.substringBefore('/')
        if (first !in ROOTS) return false
        // Em profiles/<id>/ só saves, states e resume.
        if (first == "profiles") return p.split('/').getOrNull(2) in setOf("saves", "states", "resume")
        return true
    }

    /** Devolve quantos arquivos entraram. */
    fun write(filesDir: File, out: OutputStream): Int {
        var n = 0
        ZipOutputStream(out.buffered()).use { z ->
            ROOTS.map { File(filesDir, it) }.filter { it.isDirectory }.forEach { root ->
                root.walkTopDown().filter { it.isFile }.forEach { f ->
                    val rel = f.relativeTo(filesDir).invariantSeparatorsPath
                    if (!allowed(rel)) return@forEach
                    z.putNextEntry(ZipEntry(rel))
                    f.inputStream().use { it.copyTo(z) }
                    z.closeEntry()
                    n++
                }
            }
        }
        return n
    }

    /** Volta os saves do pacote (só caminhos de save; nada fora de files/). Devolve quantos voltaram. */
    fun restore(input: InputStream, filesDir: File): Int {
        var n = 0
        val base = filesDir.canonicalPath + File.separator
        ZipInputStream(input.buffered()).use { z ->
            generateSequence { z.nextEntry }.filterNot { it.isDirectory }.forEach { e ->
                if (!allowed(e.name)) return@forEach
                val dest = File(filesDir, e.name)
                if (!dest.canonicalPath.startsWith(base)) return@forEach
                dest.parentFile?.mkdirs()
                val tmp = File(dest.path + ".part")
                tmp.outputStream().use { z.copyTo(it) }
                if (dest.exists()) dest.delete()
                tmp.renameTo(dest)
                n++
            }
        }
        return n
    }
}
