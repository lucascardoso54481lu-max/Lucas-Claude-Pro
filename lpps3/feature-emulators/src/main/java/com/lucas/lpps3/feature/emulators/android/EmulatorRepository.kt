package com.lucas.lpps3.feature.emulators.android

import android.content.Context
import android.content.pm.PackageManager
import android.net.Uri
import android.provider.DocumentsContract
import androidx.datastore.preferences.core.edit
import androidx.datastore.preferences.core.stringPreferencesKey
import androidx.datastore.preferences.preferencesDataStore
import com.lucas.lpps3.feature.emulators.config.ConfigParser
import com.lucas.lpps3.feature.emulators.config.ConfigUpgrade
import com.lucas.lpps3.feature.emulators.config.EmulatorConfig
import com.lucas.lpps3.feature.library.saf.RomFolderStore
import com.lucas.lpps3.feature.library.saf.SafRomTree
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.flow.map
import kotlinx.coroutines.withContext

private val Context.emulatorDataStore by preferencesDataStore(name = "emulator_prefs")

/** Resultado da leitura do JSON: a config e, se o arquivo do usuário tinha erro, um aviso. */
data class LoadedConfig(val config: EmulatorConfig, val warning: String? = null)

/**
 * Configuração dos emuladores. O padrão vem nos assets; uma cópia editável fica em
 * LPPS3/emulators.json na pasta do usuário e é lida a cada lançamento.
 */
class EmulatorRepository(private val context: Context, private val folderStore: RomFolderStore) {

    private val bundledText by lazy { context.assets.open(FILE_NAME).bufferedReader().use { it.readText() } }
    private val bundled by lazy { ConfigParser.parse(bundledText).getOrThrow() }

    suspend fun load(): LoadedConfig = withContext(Dispatchers.IO) {
        val userText = runCatching { readOrCreateUserFile() }.getOrNull() ?: return@withContext LoadedConfig(bundled)
        ConfigParser.parse(userText).fold(
            onSuccess = { LoadedConfig(it) },
            onFailure = { LoadedConfig(bundled, "O LPPS3/emulators.json tem um erro. Usando a configuração padrão.") },
        )
    }

    /** Pacotes da configuração que estão instalados. */
    fun installedPackages(config: EmulatorConfig): Set<String> {
        val pm = context.packageManager
        return config.systems.flatMap { it.emulators }.map { it.packageName }.toSet().filter { pkg ->
            try {
                pm.getPackageInfo(pkg, 0)
                true
            } catch (e: PackageManager.NameNotFoundException) {
                false
            }
        }.toSet()
    }

    suspend fun systemOverride(system: String): String? =
        context.emulatorDataStore.data.map { it[key(system)] }.first()

    suspend fun setSystemOverride(system: String, emulatorId: String?) {
        context.emulatorDataStore.edit { prefs -> if (emulatorId == null) prefs.remove(key(system)) else prefs[key(system)] = emulatorId }
    }

    private val copyPrefs get() = context.getSharedPreferences("emulator_config_copy", Context.MODE_PRIVATE)
    private fun copiedHash(): String? = copyPrefs.getString("hash", null)
    private fun rememberCopied() {
        copyPrefs.edit().putString("hash", ConfigUpgrade.hash(bundledText)).apply()
    }

    private fun key(system: String) = stringPreferencesKey("system_$system")

    private suspend fun readOrCreateUserFile(): String? {
        val treeUri = folderStore.rootUri.first() ?: return null
        if (!folderStore.hasPermission(treeUri)) return null
        val lpps3Id = folderStore.lpps3DirectoryId(treeUri) ?: return null
        val tree = SafRomTree(context, treeUri)
        val existing = tree.children(lpps3Id).firstOrNull { !it.isDirectory && it.name.equals(FILE_NAME, ignoreCase = true) }
        if (existing != null) {
            val userText = tree.readText(existing.uri, maxBytes = 256_000) ?: return null
            // Cópia nunca editada: recebe a versão nova do app.
            if (ConfigUpgrade.shouldReplace(userText, copiedHash(), bundledText)) {
                context.contentResolver.openOutputStream(Uri.parse(existing.uri), "wt")?.use { it.write(bundledText.toByteArray()) }
                rememberCopied()
                return bundledText
            }
            return userText
        }

        // Primeira vez: copia o padrão para a pasta do usuário, onde ele pode editar.
        val parent = DocumentsContract.buildDocumentUriUsingTree(treeUri, lpps3Id)
        val created: Uri = DocumentsContract.createDocument(context.contentResolver, parent, "application/json", FILE_NAME) ?: return null
        context.contentResolver.openOutputStream(created)?.use { it.write(bundledText.toByteArray()) }
        rememberCopied()
        return bundledText
    }

    companion object {
        const val FILE_NAME = "emulators.json"
    }
}
