package com.lucas.lpps3.feature.library.domain

data class RomFile(
    val uri: String,
    val parentFolder: String?,
    val fileName: String,
    val size: Long,
    val lastModified: Long,
)

/** Jogos de vários discos (.m3u), .bin de um .cue e cópias repetidas. */
object DiscGrouping {

    fun parseM3u(content: String): List<String> =
        content.lineSequence()
            .map { it.trim() }
            .filter { it.isNotEmpty() && !it.startsWith("#") }
            .map { it.substringAfterLast('/').substringAfterLast('\\') }
            .toList()

    private val cueFile = Regex("""^\s*FILE\s+"([^"]+)"""", RegexOption.IGNORE_CASE)

    /** Arquivos citados nas linhas FILE "…" de um .cue (as faixas .bin). */
    fun parseCue(content: String): List<String> =
        content.lineSequence()
            .mapNotNull { cueFile.find(it)?.groupValues?.get(1) }
            .map { it.substringAfterLast('/').substringAfterLast('\\') }
            .toList()

    /**
     * Esconde arquivos que fazem parte de outro: discos listados num .m3u
     * e o .bin com o mesmo nome de um .cue na mesma pasta.
     */
    fun hideReferenced(files: List<RomFile>, m3uContents: Map<String, List<String>>): List<RomFile> {
        val referenced = m3uContents.values.flatten().map { it.lowercase() }.toSet()
        val cueBases = files.filter { it.ext() == "cue" }.map { it.parentFolder to it.base() }.toSet()
        return files.filterNot { file ->
            file.fileName.lowercase() in referenced ||
                (file.ext() == "bin" && (file.parentFolder to file.base()) in cueBases)
        }
    }

    /** Mesmo sistema, mesmo título limpo e mesmo tamanho = mesma ROM; fica a primeira por nome. */
    fun dedupe(files: List<RomFile>): List<RomFile> =
        files.sortedBy { it.fileName.lowercase() }
            .distinctBy { Triple(RomClassifier.classify(it.parentFolder, it.fileName), TitleCleaner.display(it.fileName).lowercase(), it.size) }

    private fun RomFile.ext() = fileName.substringAfterLast('.', "").lowercase()
    private fun RomFile.base() = fileName.substringBeforeLast('.').lowercase()
}
