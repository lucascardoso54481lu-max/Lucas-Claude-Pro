package com.lucas.lpps3.feature.library.saf

/**
 * Converte o id de documento do SAF no caminho real do arquivo.
 * O RetroArch precisa do caminho; os outros emuladores aceitam o link do SAF.
 */
object RealPath {
    private const val PRIMARY = "primary"
    private const val RAW = "raw"
    private val volumeId = Regex("^[0-9A-Fa-f]{4}-[0-9A-Fa-f]{4}$")

    fun fromTreeDocumentId(documentId: String): String? {
        val colon = documentId.indexOf(':')
        if (colon < 0) return null
        val volume = documentId.substring(0, colon)
        val path = documentId.substring(colon + 1)
        return when {
            volume == RAW -> path.takeIf { it.startsWith("/") }
            volume == PRIMARY -> join("/storage/emulated/0", path)
            volumeId.matches(volume) -> join("/storage/$volume", path)
            else -> null
        }
    }

    private fun join(base: String, path: String) = if (path.isEmpty()) base else "$base/$path"
}
