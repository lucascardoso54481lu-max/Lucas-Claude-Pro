package com.lucas.lpps3.feature.library

import android.content.Context
import android.net.Uri
import android.provider.DocumentsContract
import com.lucas.lpps3.feature.library.data.GameDao
import com.lucas.lpps3.feature.library.data.GameEntity
import com.lucas.lpps3.feature.library.saf.RomFolderStore
import com.lucas.lpps3.feature.library.saf.SafRomTree
import com.lucas.lpps3.feature.library.scan.GameStore
import com.lucas.lpps3.feature.library.scan.LibraryScanner
import com.lucas.lpps3.feature.library.scan.ScanReport
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.combine
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.flow.map
import kotlinx.coroutines.sync.Mutex
import kotlinx.coroutines.sync.withLock
import kotlinx.coroutines.withContext

sealed interface FolderState {
    data object NotChosen : FolderState
    data object PermissionLost : FolderState
    data class Ok(val uri: Uri) : FolderState
}

/** Ponto único de acesso à biblioteca para a interface e para o reescaneamento. */
class LibraryRepository(
    private val context: Context,
    private val dao: GameDao,
    private val folderStore: RomFolderStore,
    private val scanner: LibraryScanner,
    private val covers: com.lucas.lpps3.feature.library.covers.CoverService? = null,
) {

    /** Procura capas pelo nome (depois de cada escaneamento e pelo botão). */
    suspend fun matchCovers(all: Boolean = false) = covers?.matchCovers(all)
    private val scanLock = Mutex()

    val games: Flow<List<GameEntity>> = dao.observeAll()
    val favorites: Flow<List<GameEntity>> = dao.observeFavorites()
    val recent: Flow<List<GameEntity>> = dao.observeRecent()

    private val recheck = MutableStateFlow(0)

    /** Confere de novo a permissão da pasta (ao voltar para o app). */
    fun refreshFolderState() {
        recheck.value++
    }

    val folderState: Flow<FolderState> = combine(folderStore.rootUri, recheck) { uri, _ -> uri }.map { uri ->
        when {
            uri == null -> FolderState.NotChosen
            !folderStore.hasPermission(uri) -> FolderState.PermissionLost
            else -> FolderState.Ok(uri)
        }
    }

    suspend fun setRoot(treeUri: Uri): ScanReport? {
        folderStore.setRoot(treeUri)
        return rescan()
    }

    /** Lê a pasta de novo. Null se não há pasta ou se a permissão foi perdida. */
    suspend fun rescan(): ScanReport? = withContext(Dispatchers.IO) {
        scanLock.withLock {
            val uri = folderStore.rootUri.first() ?: return@withLock null
            if (!folderStore.hasPermission(uri)) return@withLock null
            // Cria LPPS3/<Sistema> (organização opcional) e lê a pasta escolhida inteira.
            folderStore.ensureFolders(uri)
            scanner.scan(SafRomTree(context, uri), DocumentsContract.getTreeDocumentId(uri))
                .also { runCatching { covers?.matchCovers() } }
        }
    }

    suspend fun toggleFavorite(uri: String) {
        val game = dao.byUri(uri) ?: return
        dao.setFavorite(uri, !game.favorite)
    }

    suspend fun setCustomCover(uri: String, cover: String?) = dao.setCustomCover(uri, cover)

    suspend fun byUri(uri: String): GameEntity? = dao.byUri(uri)

    suspend fun recordPlay(uri: String, at: Long, addedMs: Long) = dao.recordPlay(uri, at, addedMs)

    suspend fun snapshot(): List<GameEntity> = dao.snapshot()

    suspend fun applyUserData(uri: String, favorite: Boolean, playTimeMs: Long, lastPlayedAt: Long?, emulatorOverride: String?, customCover: String?) =
        dao.applyUserData(uri, favorite, playTimeMs, lastPlayedAt, emulatorOverride, customCover)

    suspend fun setEmulatorOverride(uri: String, emulatorId: String?) = dao.setEmulatorOverride(uri, emulatorId)
}

/** Liga o scanner ao Room. */
class DaoGameStore(private val dao: GameDao) : GameStore {
    override suspend fun snapshot() = dao.snapshot()
    override suspend fun upsertKeepingUserData(games: List<GameEntity>) = dao.upsertKeepingUserData(games)
    override suspend fun deleteByUris(uris: List<String>) {
        // SQLite tem limite de parâmetros: apaga em lotes.
        uris.chunked(500).forEach { dao.deleteByUris(it) }
    }
}
