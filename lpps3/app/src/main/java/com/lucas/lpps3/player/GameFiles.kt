package com.lucas.lpps3.player

import com.lucas.lpps3.feature.library.domain.DiscGrouping

/** Como entregar a ROM ao núcleo embutido (sem copiar o original). */
sealed interface FilePlan {
    /** Um arquivo só, aberto pelo SAF. */
    data object Single : FilePlan

    /** O arquivo principal mais estes arquivos da mesma pasta (faixas, discos). */
    data class Multi(val others: List<String>) : FilePlan

    /** Extrair o .zip uma vez para o cache e abrir o arquivo de dentro. */
    data object ExtractZip : FilePlan

    data class Unsupported(val reason: String) : FilePlan
}

object GameFiles {

    /**
     * Todos os arquivos do jogo ficam na mesma pasta virtual absoluta: os núcleos procuram as faixas
     * relativas ao .cue/.gdi/.m3u, e o VFS do LibretroDroid compara o caminho exato.
     */
    fun virtualPath(name: String) = "/lpps3/$name"

    private val romExtensions: Set<String> = com.lucas.lpps3.feature.library.domain.GameSystem.entries
        .flatMap { it.folderExtensions + it.uniqueExtensions }.toSet()

    /** Arquivo principal dentro do .zip: o maior arquivo com extensão de jogo; sem nenhum, o maior. */
    fun mainEntry(entries: List<Pair<String, Long>>): String? =
        (entries.filter { ext(it.first) in romExtensions }.ifEmpty { entries }).maxByOrNull { it.second }?.first

    /** [textOf] lê arquivos de texto da mesma pasta pelo nome (.cue, .m3u, .gdi). */
    fun plan(fileName: String, textOf: (String) -> String?): FilePlan = when (ext(fileName)) {
        "zip" -> FilePlan.ExtractZip
        "7z" -> FilePlan.Unsupported("O motor embutido não abre .7z. Use .zip ou extraia o jogo.")
        "cue" -> FilePlan.Multi(DiscGrouping.parseCue(textOf(fileName).orEmpty()))
        "gdi" -> FilePlan.Multi(parseGdi(textOf(fileName).orEmpty()))
        "m3u" -> {
            val discs = DiscGrouping.parseM3u(textOf(fileName).orEmpty())
            FilePlan.Multi(
                discs.flatMap { disc ->
                    listOf(disc) + when (ext(disc)) {
                        "cue" -> DiscGrouping.parseCue(textOf(disc).orEmpty())
                        "gdi" -> parseGdi(textOf(disc).orEmpty())
                        else -> emptyList()
                    }
                }.distinct(),
            )
        }
        else -> FilePlan.Single
    }

    /** .gdi: primeira linha = número de faixas; depois "n início tipo setor ARQUIVO offset". */
    private fun parseGdi(text: String): List<String> =
        text.lineSequence().drop(1).map { it.trim() }.filter { it.isNotEmpty() }.mapNotNull { line ->
            Regex("""^\d+\s+\d+\s+\d+\s+\d+\s+("([^"]+)"|(\S+))""").find(line)?.let { m ->
                m.groupValues[2].ifEmpty { m.groupValues[3] }
            }
        }.toList()

    private fun ext(name: String) = name.substringAfterLast('.', "").lowercase()
}
