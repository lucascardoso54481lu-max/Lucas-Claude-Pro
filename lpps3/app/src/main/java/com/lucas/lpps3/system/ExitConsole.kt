package com.lucas.lpps3.system

import android.app.Activity
import android.content.ActivityNotFoundException
import android.content.Intent
import android.content.pm.PackageManager
import android.provider.Settings

/** "Sair do modo console". */
object ExitConsole {
    private const val MIUI_HOME = "com.miui.home"

    fun exit(activity: Activity) {
        if (!activity.isDefaultHome()) {
            activity.finish()
            return
        }
        // Como tela inicial, não dá para fechar: abre a launcher da MIUI.
        val miui = Intent(Intent.ACTION_MAIN)
            .addCategory(Intent.CATEGORY_HOME)
            .setPackage(MIUI_HOME)
            .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        try {
            activity.startActivity(miui)
        } catch (e: ActivityNotFoundException) {
            // Sem a launcher da MIUI: abre a escolha de tela inicial do Android.
            activity.startActivity(Intent(Settings.ACTION_HOME_SETTINGS).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
        }
    }

    fun Activity.isDefaultHome(): Boolean {
        val home = Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_HOME)
        val resolved = packageManager.resolveActivity(home, PackageManager.MATCH_DEFAULT_ONLY)
        return resolved?.activityInfo?.packageName == packageName
    }
}
