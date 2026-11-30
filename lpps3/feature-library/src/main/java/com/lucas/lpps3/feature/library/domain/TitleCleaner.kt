package com.lucas.lpps3.feature.library.domain

/** Nomes de arquivo → títulos para a tela, para ordenar e para buscar capas. */
object TitleCleaner {
    private val tags = Regex("""\s*[(\[][^)\]]*[)\]]""")
    private val spaces = Regex("""\s+""")
    private val thumbnailSpecials = Regex("""[&*/:`<>?\\|"]""")
    private val articles = listOf("the ", "a ", "an ", "o ", "a ", "os ", "as ")

    fun display(fileName: String): String {
        val base = fileName.substringBeforeLast('.')
        val cleaned = base.replace(tags, "").replace('_', ' ').replace(spaces, " ").trim()
        return cleaned.ifEmpty { base.trim() }
    }

    /** Nome usado nos servidores de capa do libretro (mantém as tags No-Intro). */
    fun thumbnailName(fileName: String): String =
        fileName.substringBeforeLast('.').replace(thumbnailSpecials, "_")

    /** Chave de ordenação: minúsculas e sem artigo inicial. */
    fun sortKey(title: String): String {
        val lower = title.lowercase().trim()
        return articles.firstOrNull { lower.startsWith(it) }?.let { lower.removePrefix(it) } ?: lower
    }
}
