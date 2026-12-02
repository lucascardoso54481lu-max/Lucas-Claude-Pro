package com.lucas.lpps3.feature.library.scan

import com.lucas.lpps3.feature.library.data.GameEntity

data class TreeEntry(
    val id: String,
    val uri: String,
    val name: String,
    val isDirectory: Boolean,
    val size: Long,
    val lastModified: Long,
)

/** Falha ao ler uma pasta: o escaneamento para sem apagar nada. */
class TreeReadException(directoryId: String, cause: Throwable) : Exception("Falha ao ler $directoryId", cause)

/** Uma árvore de pastas (SAF no app, falsa nos testes). */
interface RomTree {
    fun children(directoryId: String): List<TreeEntry>
    fun readText(uri: String, maxBytes: Int = 64_000): String?
    /** Caminho real (/storage/...) do arquivo, quando der para saber. */
    fun realPath(entry: TreeEntry): String?

    /** Caminhos dos primeiros arquivos dentro de um .zip, com as pastas (ex.: "META-INF/NOTICE.md"). */
    fun zipEntryNames(uri: String, max: Int = 5): List<String>
}

/** O que o scanner precisa do banco. */
interface GameStore {
    suspend fun snapshot(): List<GameEntity>
    suspend fun upsertKeepingUserData(games: List<GameEntity>)
    suspend fun deleteByUris(uris: List<String>)
}
