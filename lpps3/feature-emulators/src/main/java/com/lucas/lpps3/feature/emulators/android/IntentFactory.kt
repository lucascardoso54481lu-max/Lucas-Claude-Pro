package com.lucas.lpps3.feature.emulators.android

import android.content.ComponentName
import android.content.Intent
import android.net.Uri
import com.lucas.lpps3.feature.emulators.launch.LaunchSpec

object IntentFactory {

    fun build(spec: LaunchSpec): Intent = Intent(spec.action).apply {
        if (spec.activity != null) {
            component = ComponentName(spec.packageName, spec.activity)
        } else {
            setPackage(spec.packageName)
        }
        spec.dataUri?.let { setDataAndType(Uri.parse(it), "*/*") }
        spec.extras.forEach { (k, v) -> putExtra(k, v) }
        // CLEAR_TASK: se o emulador ainda estiver aberto com outro jogo, começa do zero com este.
        addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP)
        if (spec.grantUris.isNotEmpty()) addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
    }
}
