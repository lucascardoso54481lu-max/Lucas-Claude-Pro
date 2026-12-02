package com.lucas.lpps3.feature.library.saf

import android.content.Context
import android.content.Intent
import android.net.Uri
import android.provider.DocumentsContract
import android.provider.DocumentsContract.Document
import androidx.datastore.preferences.core.edit
import androidx.datastore.preferences.core.stringPreferencesKey
import androidx.datastore.preferences.preferencesDataStore
import com.lucas.lpps3.feature.library.domain.GameSystem
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.map
import kotlinx.coroutines.withContext

private val Context.libraryDataStore by preferencesDataStore(name = "library_prefs")

/** Guarda a pasta escolhida e cria LPPS3/<Sistema> dentro dela. */
class RomFolderStore(private val context: Context) {

    private val rootKey = stringPreferencesKey("root_tree_uri")

    val rootUri: Flow<Uri?> = context.libraryDataStore.data.map { prefs -> prefs[rootKey]?.let(Uri::parse) }

    /** Chamado com a pasta escolhida no seletor do Android. */
    suspend fun setRoot(treeUri: Uri) = withContext(Dispatchers.IO) {
        context.contentResolver.takePersistableUriPermission(
            treeUri,
            Intent.FLAG_GRANT_READ_URI_PERMISSION or Intent.FLAG_GRANT_WRITE_URI_PERMISSION,
        )
        ensureFolders(treeUri)
        context.libraryDataStore.edit { it[rootKey] = treeUri.toString() }
    }

    private val coverKey = stringPreferencesKey("cover_tree_uri")

    /** Pasta de capas escolhida (null = pasta Download). */
    val coverUri: Flow<Uri?> = context.libraryDataStore.data.map { prefs -> prefs[coverKey]?.let(Uri::parse) }

    suspend fun setCoverRoot(treeUri: Uri?) = withContext(Dispatchers.IO) {
        if (treeUri != null) context.contentResolver.takePersistableUriPermission(treeUri, Intent.FLAG_GRANT_READ_URI_PERMISSION)
        context.libraryDataStore.edit { if (treeUri == null) it.remove(coverKey) else it[coverKey] = treeUri.toString() }
    }

    fun hasPermission(treeUri: Uri): Boolean =
        context.contentResolver.persistedUriPermissions.any { it.uri == treeUri && it.isReadPermission }

    /** Id do documento da pasta LPPS3 (a própria pasta escolhida, se ela já se chamar LPPS3). */
    fun lpps3DirectoryId(treeUri: Uri): String? {
        val tree = SafRomTree(context, treeUri)
        val rootId = DocumentsContract.getTreeDocumentId(treeUri)
        if (rootId.substringAfterLast('/').substringAfterLast(':').equals(GameSystem.ROOT_FOLDER, ignoreCase = true)) return rootId
        return tree.children(rootId).firstOrNull { it.isDirectory && it.name.equals(GameSystem.ROOT_FOLDER, ignoreCase = true) }?.id
    }

    /** Cria LPPS3 e as pastas de sistema que faltam. Devolve o id de LPPS3. */
    fun ensureFolders(treeUri: Uri): String? {
        val tree = SafRomTree(context, treeUri)
        val rootId = DocumentsContract.getTreeDocumentId(treeUri)
        val lpps3Id = lpps3DirectoryId(treeUri) ?: createDir(treeUri, rootId, GameSystem.ROOT_FOLDER) ?: return null
        val existing = tree.children(lpps3Id).filter { it.isDirectory }.map { it.name.lowercase() }.toSet()
        val wanted = GameSystem.entries.map { it.folder } + GameSystem.BIOS_FOLDER
        wanted.filter { it.lowercase() !in existing }.forEach { createDir(treeUri, lpps3Id, it) }
        return lpps3Id
    }

    private fun createDir(treeUri: Uri, parentId: String, name: String): String? = try {
        val parent = DocumentsContract.buildDocumentUriUsingTree(treeUri, parentId)
        DocumentsContract.createDocument(context.contentResolver, parent, Document.MIME_TYPE_DIR, name)
            ?.let(DocumentsContract::getDocumentId)
    } catch (e: Exception) {
        null
    }
}
