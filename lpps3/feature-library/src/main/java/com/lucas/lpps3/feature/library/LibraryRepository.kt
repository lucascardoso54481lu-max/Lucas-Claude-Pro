package com.lucas.lpps3.feature.library

import android.content.Context
import android.net.Uri
import android.provider.DocumentsContract
import com.lucas.lpps3.feature.library.data.GameDao
import com.lucas.lpps3.feature.library.data.GameEntity
import com.lucas.lpps3.feature.library.data.ProfileGameData
import com.lucas.lpps3.feature.library.data.ProfileOverlay
import com.lucas.lpps3.feature.library.saf.RomFolderStore
import com.lucas.lpps3.feature.library.saf.SafRomTree
import com.lucas.lpps3.feature.library.scan.GameStore
import com.lucas.lpps3.feature.library.scan.LibraryScanner
import com.lucas.lpps3.feature.library.scan.ScanReport
import com.lucas.lpps3.feature.library.scan.ScanRoot
import com.lucas.lpps3.feature.library.files.FileRomTree
import com.lucas.lpps3.feature.library.files.PackExtractor
import android.os.Build
import android.os.Environment
import java.io.File
import java.io.InputStream
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.combine
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.flow.flatMapLatest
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
    /** Jogos tirados de .zip com vários jogos (files/packs). */
    private val packs: PackExtractor? = null,
    /** Registro da última busca (o assistente lê). */
    private val scanLogs: com.lucas.lpps3.feature.library.scan.ScanLogStore? = null,
    /** Perfil atual: favoritos, recentes e tempo jogado são de cada perfil. */
    private val profileId: Flow<String> = kotlinx.coroutines.flow.flowOf(com.lucas.lpps3.core.profile.ActiveProfile.DEFAULT_ID),
) {
    fun lastScanLog(): com.lucas.lpps3.feature.library.scan.ScanLog? = scanLogs?.last()

    /**
     * Procurar capas depois da busca de jogos só quando as capas estão ligadas: a procura carrega
     * listas grandes (milhares de nomes por console) na memória. O app define pelo que está nas Configurações.
     */
    @Volatile var coversEnabled: suspend () -> Boolean = { true }

    private val fileTree = FileRomTree()
    @Volatile private var lastScanAt = 0L
    @Volatile private var lastScanHadDownloads = false

    /** Pasta Download do celular. */
    private val downloadDir: File get() = Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOWNLOADS)

    /** "Acesso a todos os arquivos" (Android 11+): sem ele, a pasta Download não é lida. */
    fun hasDownloadAccess(): Boolean = Build.VERSION.SDK_INT >= Build.VERSION_CODES.R && Environment.isExternalStorageManager()


    /** Procura capas pelo nome (depois de cada escaneamento e pelo botão). */
    suspend fun matchCovers(all: Boolean = false) = covers?.matchCovers(all)
    private val scanLock = Mutex()

    /** Biblioteca vista pelo perfil atual (o primeiro perfil usa as colunas antigas; os outros, a tabela profile_games). */
    @OptIn(kotlinx.coroutines.ExperimentalCoroutinesApi::class)
    val games: Flow<List<GameEntity>> = profileId.flatMapLatest { id ->
        if (isDefault(id)) dao.observeAll() else combine(dao.observeAll(), dao.observeProfileData(id)) { g, d -> ProfileOverlay.apply(g, d) }
    }
    val favorites: Flow<List<GameEntity>> = games.map(ProfileOverlay::favorites)
    val recent: Flow<List<GameEntity>> = games.map(ProfileOverlay::recent)

    private fun isDefault(id: String) = id == com.lucas.lpps3.core.profile.ActiveProfile.DEFAULT_ID

    /** Apaga favoritos e tempo jogado de um perfil apagado. */
    suspend fun deleteProfileData(id: String) { if (!isDefault(id)) dao.deleteProfileData(id) }

    private val recheck = MutableStateFlow(0)

    /** Confere de novo a permissão da pasta (ao voltar para o app). */
    fun refreshFolderState() {
        recheck.value++
    }

    val downloadAccess: Flow<Boolean> = recheck.map { hasDownloadAccess() }

    val folderState: Flow<FolderState> = combine(folderStore.rootUri, recheck) { uri, _ -> uri }.map { uri ->
        when {
            uri == null -> FolderState.NotChosen
            !folderStore.hasPermission(uri) -> FolderState.PermissionLost
            else -> FolderState.Ok(uri)
        }
    }

    /** Pasta de capas (null = pasta Download). */
    val coverFolder: Flow<Uri?> = folderStore.coverUri

    suspend fun setCoverFolder(treeUri: Uri?) = folderStore.setCoverRoot(treeUri)

    suspend fun setRoot(treeUri: Uri): ScanReport? {
        folderStore.setRoot(treeUri)
        return rescan()
    }

    /**
     * Lê de novo a pasta escolhida, a pasta Download (com acesso a todos os arquivos) e os jogos
     * tirados de pacotes. Null se nenhuma pasta pode ser lida. Jogos de pasta sem acesso agora não somem.
     */
    suspend fun rescan(): ScanReport? = withContext(Dispatchers.IO) {
        scanLock.withLock {
            lastScanAt = System.currentTimeMillis()
            lastScanHadDownloads = hasDownloadAccess()
            val roots = mutableListOf<ScanRoot>()
            val unavailable = mutableListOf<(String) -> Boolean>()
            val uri = folderStore.rootUri.first()
            if (uri != null && folderStore.hasPermission(uri)) {
                // Cria LPPS3/<Sistema> (organização opcional) e lê a pasta escolhida inteira.
                folderStore.ensureFolders(uri)
                roots += ScanRoot(SafRomTree(context, uri), DocumentsContract.getTreeDocumentId(uri), "Pasta de ROMs")
            } else if (uri != null) {
                unavailable += { it.startsWith("content:") }
            }
            val dl = downloadDir
            val dlPrefix = FileRomTree.uriOf(dl).trimEnd('/') + "/"
            if (hasDownloadAccess() && dl.isDirectory) roots += ScanRoot(fileTree, dl.absolutePath, "Download") else unavailable += { it.startsWith(dlPrefix) }
            if (roots.isEmpty()) {
                scanLogs?.save(
                    com.lucas.lpps3.feature.library.scan.ScanLog(
                        System.currentTimeMillis(), emptyList(), 0, 0, 0, 0, emptyList(),
                        error = if (uri == null) "Nenhuma pasta de ROMs escolhida e sem acesso à Download" else "Sem acesso à pasta de ROMs (permissão perdida)",
                    ),
                )
                return@withLock null
            }

            val packs = packs
            if (packs != null) { packs.root.mkdirs(); roots += ScanRoot(fileTree, packs.root.absolutePath, "Jogos de pacotes .zip") }
            val keep: (String) -> Boolean = { u -> unavailable.any { it(u) } }
            val known = packs?.knownKeys().orEmpty()
            // Regras novas (ex.: APK e NOTICE.md não são jogo): abre todo .zip de novo uma vez.
            val rulesFile = File(context.filesDir, "scan-rules-version")
            val trust = runCatching { rulesFile.readText().trim() }.getOrNull() == SCAN_RULES_VERSION
            var report = try {
                scanner.scan(roots, keep, known, trustZipCache = trust)
            } catch (e: Exception) {
                scanLogs?.save(
                    com.lucas.lpps3.feature.library.scan.ScanLog(
                        System.currentTimeMillis(), roots.map { it.label }, 0, 0, 0, 0, emptyList(),
                        error = "A leitura parou: ${e.message ?: "erro ao ler uma pasta"} (pasta apagada, cartão removido ou permissão perdida)",
                    ),
                )
                throw e
            }
            var extracted = 0
            if (packs != null) {
                val current = report.packs.map { LibraryScanner.packKey(it.entry.uri, it.entry.size, it.entry.lastModified) to it }
                var changed = false
                current.filter { it.first !in known }.forEach { (key, pack) ->
                    val ok = packs.extract(key) { open(pack.entry.uri) }
                    if (ok) extracted++
                    changed = ok || changed
                }
                // Só apaga pacotes antigos quando todas as pastas foram lidas.
                if (unavailable.isEmpty() && (known - current.map { it.first }.toSet()).isNotEmpty()) {
                    packs.removeExcept(current.map { it.first }.toSet())
                    changed = true
                }
                if (changed) {
                    val second = scanner.scan(roots, keep, packs.knownKeys(), trustZipCache = trust)
                    report = second.copy(added = report.added + second.added)
                }
            }
            if (!trust) runCatching { rulesFile.writeText(SCAN_RULES_VERSION) }
            scanLogs?.save(
                com.lucas.lpps3.feature.library.scan.ScanLog(
                    at = System.currentTimeMillis(),
                    roots = roots.map { it.label },
                    foldersRead = report.foldersRead,
                    gamesFound = report.added + report.updated + report.unchanged,
                    added = report.added,
                    removed = report.removed,
                    ignored = report.ignoredFiles,
                    packsExtracted = extracted,
                ),
            )
            report.also { if (runCatching { coversEnabled() }.getOrDefault(false)) runCatching { covers?.matchCovers() } }
        }
    }

    /** Ao voltar para o app: lê de novo se a última leitura tem mais de [minIntervalMs]. Devolve jogos novos. */
    suspend fun autoRescan(minIntervalMs: Long = 20_000): Int {
        // Acabou de liberar (ou tirar) o acesso à Download: lê na hora.
        val accessChanged = hasDownloadAccess() != lastScanHadDownloads
        if (!accessChanged && System.currentTimeMillis() - lastScanAt < minIntervalMs) return 0
        return rescan()?.added ?: 0
    }

    private fun open(uri: String): InputStream? =
        if (FileRomTree.isFileUri(uri)) FileRomTree.fileOf(uri).inputStream() else context.contentResolver.openInputStream(Uri.parse(uri))

    suspend fun toggleFavorite(uri: String) {
        val id = profileId.first()
        if (isDefault(id)) {
            val game = dao.byUri(uri) ?: return
            dao.setFavorite(uri, !game.favorite)
        } else {
            val cur = dao.profileData(id, uri) ?: ProfileGameData(id, uri)
            dao.putProfileData(cur.copy(favorite = !cur.favorite))
        }
    }

    suspend fun setCustomCover(uri: String, cover: String?) = dao.setCustomCover(uri, cover)

    suspend fun byUri(uri: String): GameEntity? = dao.byUri(uri)

    suspend fun recordPlay(uri: String, at: Long, addedMs: Long) {
        val id = profileId.first()
        if (isDefault(id)) {
            dao.recordPlay(uri, at, addedMs)
        } else {
            val cur = dao.profileData(id, uri) ?: ProfileGameData(id, uri)
            dao.putProfileData(cur.copy(lastPlayedAt = at, playTimeMs = cur.playTimeMs + addedMs))
        }
    }

    suspend fun snapshot(): List<GameEntity> = dao.snapshot()

    suspend fun applyUserData(uri: String, favorite: Boolean, playTimeMs: Long, lastPlayedAt: Long?, emulatorOverride: String?, customCover: String?) =
        dao.applyUserData(uri, favorite, playTimeMs, lastPlayedAt, emulatorOverride, customCover)

    suspend fun setEmulatorOverride(uri: String, emulatorId: String?) = dao.setEmulatorOverride(uri, emulatorId)
}

/** Muda quando as regras de "o que é jogo" mudam: força abrir todo .zip de novo uma vez. */
private const val SCAN_RULES_VERSION = "2"

/** Liga o scanner ao Room. */
class DaoGameStore(private val dao: GameDao) : GameStore {
    override suspend fun snapshot() = dao.snapshot()
    override suspend fun upsertKeepingUserData(games: List<GameEntity>) = dao.upsertKeepingUserData(games)
    override suspend fun deleteByUris(uris: List<String>) {
        // SQLite tem limite de parâmetros: apaga em lotes.
        uris.chunked(500).forEach { dao.deleteByUris(it) }
    }
}
