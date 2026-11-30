package com.lucas.lpps3.feature.library.domain

/** Nomes de arquivo → títulos para a tela, para ordenar e para buscar capas. */
object TitleCleaner {
    private val tags = Regex("""\s*[(\[][^)\]]*[)\]]""")
    private val spaces = Regex("""\s+""")
    private val thumbnailSpecials = Regex("""[&*/:`<>?\\|"]""")
    private val articles = listOf("the ", "an ", "a ", "os ", "as ", "o ")
    private val marks = Regex("""\p{Mn}+""")

    fun display(fileName: String): String {
        val base = fileName.substringBeforeLast('.')
        val cleaned = base.replace(tags, "").replace('_', ' ').replace(spaces, " ").trim()
        return cleaned.ifEmpty { base.trim() }
    }

    /** Nome usado nos servidores de capa do libretro (mantém as tags No-Intro). */
    fun thumbnailName(fileName: String): String =
        fileName.substringBeforeLast('.').replace(thumbnailSpecials, "_")

    /** Chave de ordenação: minúsculas, sem acento e sem artigo inicial. */
    fun sortKey(title: String): String {
        val lower = java.text.Normalizer.normalize(title, java.text.Normalizer.Form.NFD).replace(marks, "").lowercase().trim()
        return articles.firstOrNull { lower.startsWith(it) }?.let { lower.removePrefix(it) } ?: lower
    }
}
