package com.lucas.lpps3.ui.xmb

import android.net.Uri
import com.lucas.lpps3.feature.library.FolderState
import com.lucas.lpps3.feature.library.LibraryRepository
import com.lucas.lpps3.feature.library.covers.CoverUrls
import com.lucas.lpps3.feature.library.data.GameEntity
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.combine
import javax.inject.Inject

/** A biblioteca real (Room + SAF) no formato da tela em cruz. */
class LibraryCatalogSource @Inject constructor(private val repository: LibraryRepository) : XmbCatalogSource {

    override val input: Flow<CatalogInput> = combine(
        repository.games,
        repository.favorites,
        repository.recent,
        repository.folderState,
    ) { games, favorites, recent, folder ->
        CatalogInput(
            games = games.map { it.toCatalog() },
            favorites = favorites.map { it.toCatalog() },
            recent = recent.map { it.toCatalog() },
            folder = when (folder) {
                FolderState.NotChosen -> FolderStatus.NotChosen
                FolderState.PermissionLost -> FolderStatus.PermissionLost
                is FolderState.Ok -> FolderStatus.Ok
            },
        )
    }

    override suspend fun toggleFavorite(gameId: String) = repository.toggleFavorite(gameId)

    override suspend fun setCover(gameId: String, coverUri: String) = repository.setCustomCover(gameId, coverUri)

    override suspend fun setRomFolder(treeUri: String): String =
        message(repository.setRoot(Uri.parse(treeUri)))

    override suspend fun rescan(): String = message(repository.rescan())

    private fun message(report: com.lucas.lpps3.feature.library.scan.ScanReport?): String = when {
        report == null -> "Não consegui ler a pasta. Escolha a pasta de ROMs de novo."
        report.added == 0 && report.removed == 0 && report.updated == 0 -> "Nenhuma mudança. ${report.unchanged} jogos."
        else -> "${report.added} novos, ${report.removed} removidos, ${report.unchanged + report.updated} mantidos."
    }

    private fun GameEntity.toCatalog() = CatalogGame(
        uri = uri,
        title = title,
        fileName = fileName,
        systemId = system.name,
        systemName = system.displayName,
        favorite = favorite,
        coverUri = customCoverUri ?: CoverUrls.boxart(system, fileName),
    )
}
