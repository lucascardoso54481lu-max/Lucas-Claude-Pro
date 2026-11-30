package com.lucas.lpps3.system

import android.app.Activity
import android.os.Build
import android.view.Display

data class ModeInfo(val id: Int, val width: Int, val height: Int, val refreshRate: Float)

/** Maior taxa de atualização com a mesma resolução do modo atual; empate fica no atual. */
fun pickHighestRefresh(modes: List<ModeInfo>, current: ModeInfo): Int =
    modes.filter { it.width == current.width && it.height == current.height }
        .maxWithOrNull(compareBy<ModeInfo> { it.refreshRate }.thenBy { if (it.id == current.id) 1 else 0 })
        ?.takeIf { it.refreshRate > current.refreshRate }
        ?.id ?: current.id

/** Pede ao sistema o modo de tela mais fluido disponível. */
fun Activity.applyHighestRefreshRate() {
    @Suppress("DEPRECATION")
    val display: Display = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) display ?: return else windowManager.defaultDisplay
    val current = display.mode.toInfo()
    val best = pickHighestRefresh(display.supportedModes.map { it.toInfo() }, current)
    if (best != current.id) {
        window.attributes = window.attributes.apply { preferredDisplayModeId = best }
    }
}

private fun Display.Mode.toInfo() = ModeInfo(modeId, physicalWidth, physicalHeight, refreshRate)
