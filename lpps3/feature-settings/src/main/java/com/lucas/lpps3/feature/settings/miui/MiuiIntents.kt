package com.lucas.lpps3.feature.settings.miui

import android.app.NotificationManager
import android.content.ActivityNotFoundException
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.net.Uri
import android.os.Build
import android.os.PowerManager
import android.provider.Settings

/** Telas de configuração de cada passo; tenta em ordem e cai nos detalhes do app. */
object MiuiIntents {
    private const val SECURITY_CENTER = "com.miui.securitycenter"

    fun isMiui(): Boolean = Build.MANUFACTURER.equals("Xiaomi", ignoreCase = true) ||
        Build.BRAND.equals("Redmi", ignoreCase = true) || Build.BRAND.equals("POCO", ignoreCase = true)

    fun candidates(step: MiuiStep, pkg: String): List<Intent> {
        val packageUri = Uri.parse("package:$pkg")
        val specific = when (step) {
            MiuiStep.Battery -> listOf(
                Intent(Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS, packageUri),
                Intent(Settings.ACTION_IGNORE_BATTERY_OPTIMIZATION_SETTINGS),
            )
            MiuiStep.Autostart -> listOf(
                Intent().setComponent(ComponentName(SECURITY_CENTER, "com.miui.permcenter.autostart.AutoStartManagementActivity")),
            )
            MiuiStep.BackgroundPopups -> listOf(
                Intent("miui.intent.action.APP_PERM_EDITOR")
                    .setClassName(SECURITY_CENTER, "com.miui.permcenter.permissions.PermissionsEditorActivity")
                    .putExtra("extra_pkgname", pkg),
                Intent("miui.intent.action.APP_PERM_EDITOR").putExtra("extra_pkgname", pkg),
            )
            MiuiStep.Overlay -> listOf(Intent(Settings.ACTION_MANAGE_OVERLAY_PERMISSION, packageUri))
            MiuiStep.DoNotDisturb -> listOf(Intent(Settings.ACTION_NOTIFICATION_POLICY_ACCESS_SETTINGS))
        }
        return specific + Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, packageUri)
    }

    /** Abre a primeira tela que existir. Falso se nenhuma abriu. */
    fun open(context: Context, step: MiuiStep): Boolean {
        for (intent in candidates(step, context.packageName)) {
            try {
                context.startActivity(intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
                return true
            } catch (e: ActivityNotFoundException) {
                continue
            } catch (e: SecurityException) {
                continue
            }
        }
        return false
    }

    fun status(context: Context, step: MiuiStep): StepStatus = StepStatus(
        step,
        when (step) {
            MiuiStep.Battery -> context.getSystemService(PowerManager::class.java).isIgnoringBatteryOptimizations(context.packageName)
            MiuiStep.Overlay -> Settings.canDrawOverlays(context)
            MiuiStep.DoNotDisturb -> context.getSystemService(NotificationManager::class.java).isNotificationPolicyAccessGranted
            MiuiStep.Autostart, MiuiStep.BackgroundPopups -> null
        },
    )
}
