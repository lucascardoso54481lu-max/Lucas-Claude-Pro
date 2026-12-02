package com.lucas.lpps3.feature.library.scan

/** O log da busca em linhas curtas, em PT-BR (tela de relatório e assistente). */
object ScanLogText {
    private const val EXAMPLES = 8

    fun lines(log: ScanLog, dateText: String): List<String> = buildList {
        add("Última busca: $dateText")
        log.error?.let { add("Erro: $it") }
        if (log.roots.isNotEmpty()) add("Pastas lidas: ${log.roots.joinToString()} (${log.foldersRead} pastas)")
        add("Jogos: ${log.gamesFound} (${plural(log.added, "novo", "novos")}, ${plural(log.removed, "removido", "removidos")})")
        if (log.packsExtracted > 0) add("Pacotes .zip abertos: ${log.packsExtracted}")
        add("Ignorados: ${log.ignored.size}")
        log.ignored.groupBy { it.reason }.entries.sortedByDescending { it.value.size }.forEach { (reason, files) ->
            add("${files.size} × ${reason.explain()}")
        }
        log.ignored.take(EXAMPLES).forEach { add("• ${it.path}") }
        if (log.ignored.size > EXAMPLES) add("… e mais ${log.ignored.size - EXAMPLES}")
    }

    private fun plural(n: Int, one: String, many: String) = "$n ${if (n == 1) one else many}"
}
