package com.lucas.lpps3.feature.library.domain

/** Decide o sistema de um arquivo: a pasta manda; fora das pastas, só extensões únicas. */
object RomClassifier {

    fun classify(parentFolder: String?, fileName: String): GameSystem? {
        if (parentFolder.equals(GameSystem.BIOS_FOLDER, ignoreCase = true)) return null
        val ext = fileName.substringAfterLast('.', "").lowercase()
        if (ext.isEmpty()) return null

        GameSystem.byFolder(parentFolder)?.let { system ->
            return if (ext in system.folderExtensions || ext in GameSystem.ARCHIVE_EXTENSIONS) system else null
        }
        return GameSystem.entries.firstOrNull { ext in it.uniqueExtensions }
    }
}
