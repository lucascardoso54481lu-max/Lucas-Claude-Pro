package com.lucas.lpps3.feature.library.scan

import java.io.File

/** Por que um arquivo não virou jogo. */
enum class IgnoreReason {
    NotAGame,
    DiscNeedsSystemFolder,
    ZipWithoutGame,
    SevenZipOutsideFolder,
    NotForThisSystem,
    Document,
    AndroidApp,
    CoverImage;

    fun explain(): String = when (this) {
        NotAGame -> "não é jogo (extensão desconhecida)"
        DiscNeedsSystemFolder -> "jogo de disco fora de uma pasta com o nome do console (ex.: PS1, PSP)"
        ZipWithoutGame -> ".zip sem jogo reconhecido dentro"
        SevenZipOutsideFolder -> ".7z fora de uma pasta de console (o .7z não é aberto para olhar dentro)"
        NotForThisSystem -> "extensão que não é deste console (pela pasta)"
        Document -> "arquivo de texto (README, NOTICE, .md pequeno), não é jogo"
        AndroidApp -> "aplicativo Android (.apk), não é jogo"
        CoverImage -> "imagem (vira capa se tiver o nome de um jogo)"
    }
}

data class IgnoredFile(val path: String, val reason: IgnoreReason)

/** Registro de uma busca de jogos, para o assistente consultar. */
data class ScanLog(
    val at: Long,
    val roots: List<String>,
    val foldersRead: Int,
    val gamesFound: Int,
    val added: Int,
    val removed: Int,
    val ignored: List<IgnoredFile>,
    val packsExtracted: Int = 0,
    /** Falha que interrompeu a busca (null = terminou). */
    val error: String? = null,
)

/** Guarda a última busca num arquivo de texto simples (linhas com tab). */
class ScanLogStore(private val dir: File) {
    private val file get() = File(dir, "last-scan.tsv")

    fun save(log: ScanLog) {
        dir.mkdirs()
        val text = buildString {
            line("at", log.at.toString())
            log.roots.forEach { line("root", it) }
            line("folders", log.foldersRead.toString())
            line("found", log.gamesFound.toString())
            line("added", log.added.toString())
            line("removed", log.removed.toString())
            line("packs", log.packsExtracted.toString())
            log.error?.let { line("error", it) }
            log.ignored.take(MAX_IGNORED).forEach { line("ignored", it.reason.name, it.path) }
        }
        val tmp = File(dir, "last-scan.tmp")
        tmp.writeText(text)
        tmp.renameTo(file)
    }

    fun last(): ScanLog? = runCatching {
        if (!file.isFile) return null
        var log = ScanLog(0, emptyList(), 0, 0, 0, 0, emptyList())
        file.readLines().forEach { raw ->
            val p = raw.split('\t')
            when (p[0]) {
                "at" -> log = log.copy(at = p[1].toLong())
                "root" -> log = log.copy(roots = log.roots + p[1])
                "folders" -> log = log.copy(foldersRead = p[1].toInt())
                "found" -> log = log.copy(gamesFound = p[1].toInt())
                "added" -> log = log.copy(added = p[1].toInt())
                "removed" -> log = log.copy(removed = p[1].toInt())
                "packs" -> log = log.copy(packsExtracted = p[1].toInt())
                "error" -> log = log.copy(error = p[1])
                "ignored" -> IgnoreReason.entries.firstOrNull { it.name == p[1] }?.let { r ->
                    log = log.copy(ignored = log.ignored + IgnoredFile(p[2], r))
                }
            }
        }
        log
    }.getOrNull()

    private fun StringBuilder.line(vararg parts: String) {
        append(parts.joinToString("\t") { it.replace('\t', ' ').replace('\n', ' ') }).append('\n')
    }

    private companion object { const val MAX_IGNORED = 2_000 }
}
