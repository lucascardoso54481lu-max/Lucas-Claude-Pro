package com.lucas.lpps3.feature.emulators.apps

import android.app.PendingIntent
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.pm.PackageInfo
import android.content.pm.PackageInstaller
import android.content.pm.PackageManager
import android.net.Uri
import android.os.Build
import android.provider.Settings
import com.lucas.lpps3.feature.emulators.download.Verify
import java.io.File
import java.security.MessageDigest

/** Instala APKs oficiais pelo instalador do Android, sempre com confirmação do usuário. */
class ApkInstaller(private val context: Context) {

    private val pm get() = context.packageManager

    /** O usuário precisa liberar "instalar apps desconhecidos" para o LPPS3 uma vez. */
    fun canInstall(): Boolean = pm.canRequestPackageInstalls()

    fun openPermissionSettings() {
        context.startActivity(
            Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:${context.packageName}"))
                .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK),
        )
    }

    /** Confere o APK antes de instalar. Devolve a mensagem de erro, ou null se está tudo certo. */
    fun check(apk: File, expectedPackage: String?, sha256: String?): String? {
        if (sha256 != null && !Verify.sha256(apk).equals(sha256, ignoreCase = true)) {
            return "O arquivo baixado não bate com o publicado pelo desenvolvedor (SHA-256). Não instalei."
        }
        @Suppress("DEPRECATION")
        val flags = PackageManager.GET_SIGNING_CERTIFICATES or PackageManager.GET_SIGNATURES
        val archive = pm.getPackageArchiveInfo(apk.absolutePath, flags) ?: return "O arquivo não é um APK válido."
        if (expectedPackage != null && archive.packageName != expectedPackage) {
            return "O APK é de outro app (${archive.packageName}). Não instalei."
        }
        val minSdk = archive.applicationInfo?.minSdkVersion ?: 0
        if (minSdk > Build.VERSION.SDK_INT) return "Este emulador precisa de um Android mais novo (API $minSdk)."
        val installed = installedInfo(archive.packageName, flags)
        if (installed != null) {
            val old = certHashes(installed)
            val new = certHashes(archive)
            if (old.isNotEmpty() && new.isNotEmpty() && old.intersect(new).isEmpty()) {
                return "A assinatura do APK novo é diferente da do app instalado. Não instalei (pode ser um arquivo falso)."
            }
        }
        return null
    }

    fun install(apk: File) {
        val installer = pm.packageInstaller
        val params = PackageInstaller.SessionParams(PackageInstaller.SessionParams.MODE_FULL_INSTALL)
        val sessionId = installer.createSession(params)
        installer.openSession(sessionId).use { session ->
            apk.inputStream().use { input ->
                session.openWrite("base.apk", 0, apk.length()).use { out ->
                    input.copyTo(out)
                    session.fsync(out)
                }
            }
            val intent = Intent(context, InstallResultReceiver::class.java)
            val pending = PendingIntent.getBroadcast(
                context, sessionId, intent,
                PendingIntent.FLAG_UPDATE_CURRENT or (if (Build.VERSION.SDK_INT >= 31) PendingIntent.FLAG_MUTABLE else 0),
            )
            session.commit(pending.intentSender)
        }
    }

    fun installedVersion(packageName: String?): String? =
        packageName?.let { runCatching { pm.getPackageInfo(it, 0).versionName }.getOrNull() }

    fun open(packageName: String): Boolean {
        val intent = pm.getLaunchIntentForPackage(packageName) ?: return false
        context.startActivity(intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
        return true
    }

    private fun installedInfo(pkg: String, flags: Int): PackageInfo? = runCatching { pm.getPackageInfo(pkg, flags) }.getOrNull()

    @Suppress("DEPRECATION")
    private fun certHashes(info: PackageInfo): Set<String> {
        val sigs = info.signingInfo?.let { if (it.hasMultipleSigners()) it.apkContentsSigners else it.signingCertificateHistory }
            ?: info.signatures ?: return emptySet()
        return sigs.map { s -> MessageDigest.getInstance("SHA-256").digest(s.toByteArray()).joinToString("") { "%02x".format(it) } }.toSet()
    }
}

/** Recebe o resultado da instalação; quando o Android pede confirmação, abre a tela dele. */
class InstallResultReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
        when (intent.getIntExtra(PackageInstaller.EXTRA_STATUS, PackageInstaller.STATUS_FAILURE)) {
            PackageInstaller.STATUS_PENDING_USER_ACTION -> {
                @Suppress("DEPRECATION")
                val confirm = intent.getParcelableExtra<Intent>(Intent.EXTRA_INTENT) ?: return
                context.startActivity(confirm.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
            }
            PackageInstaller.STATUS_SUCCESS -> InstallEvents.emit(InstallEvent.Installed)
            else -> InstallEvents.emit(InstallEvent.Failed(intent.getStringExtra(PackageInstaller.EXTRA_STATUS_MESSAGE)))
        }
    }
}

sealed interface InstallEvent {
    data object Installed : InstallEvent
    data class Failed(val message: String?) : InstallEvent
}

/** Canal simples para a tela saber o fim da instalação. */
object InstallEvents {
    val flow = kotlinx.coroutines.flow.MutableSharedFlow<InstallEvent>(extraBufferCapacity = 4)
    fun emit(e: InstallEvent) {
        flow.tryEmit(e)
    }
}
