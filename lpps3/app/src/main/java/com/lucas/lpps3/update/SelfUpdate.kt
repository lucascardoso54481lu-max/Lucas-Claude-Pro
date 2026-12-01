package com.lucas.lpps3.update

import android.content.Context
import com.lucas.lpps3.feature.emulators.apps.ApkInstaller
import com.lucas.lpps3.feature.emulators.apps.GithubReleases
import com.lucas.lpps3.feature.emulators.apps.ReleaseAsset
import com.lucas.lpps3.feature.emulators.download.Downloader
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import java.io.File

/** Atualização do próprio LPPS3 pelas releases do repositório do Lucas no GitHub. */
object SelfUpdate {
    const val REPO = "lucascardoso54481lu-max/Lucas-Claude-Pro"
    val ASSET = Regex("""LPPS3-\d+(\.\d+)*\.apk""")

    fun isNewer(tag: String, current: String?): Boolean = GithubReleases.isNewer(tag, current)
}

class SelfUpdater(private val context: Context) {
    private val installer = ApkInstaller(context)

    val currentVersion: String?
        get() = runCatching { context.packageManager.getPackageInfo(context.packageName, 0).versionName }.getOrNull()

    /** A versão nova, se houver. */
    suspend fun check(): ReleaseAsset? = withContext(Dispatchers.IO) {
        GithubReleases.fetchLatest(SelfUpdate.REPO, SelfUpdate.ASSET)?.takeIf { SelfUpdate.isNewer(it.tag, currentVersion) }
    }

    /** Baixa, confere (SHA-256, pacote, mesma assinatura) e abre o instalador do Android. Devolve a mensagem para o usuário. */
    suspend fun update(asset: ReleaseAsset, onPercent: (Int?) -> Unit): String = withContext(Dispatchers.IO) {
        if (!installer.canInstall()) {
            installer.openPermissionSettings()
            return@withContext "Libere \"Instalar apps desconhecidos\" para o LPPS3 e tente de novo."
        }
        val file = File(context.cacheDir, "apks/lpps3-update.apk")
        Downloader().download(asset.url, file, { onPercent(it.percent) }, { false }).exceptionOrNull()?.let {
            return@withContext "Não consegui baixar a atualização: ${it.message}"
        }
        installer.check(file, context.packageName, asset.sha256)?.let { file.delete(); return@withContext it }
        runCatching { installer.install(file) }.getOrElse { return@withContext "Não consegui abrir o instalador do Android." }
        "Confirme a atualização na tela do Android. Seus jogos e configurações ficam."
    }
}
