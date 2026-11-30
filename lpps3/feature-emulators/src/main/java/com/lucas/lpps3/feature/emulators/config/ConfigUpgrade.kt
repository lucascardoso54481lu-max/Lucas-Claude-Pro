package com.lucas.lpps3.feature.emulators.config

import java.security.MessageDigest

/** Decide se a cópia do usuário (LPPS3/emulators.json) pode ser trocada pela versão nova do app. */
object ConfigUpgrade {
    fun hash(text: String): String =
        MessageDigest.getInstance("SHA-256").digest(text.toByteArray()).joinToString("") { "%02x".format(it) }

    /** Só troca se o usuário nunca editou a cópia (ela ainda é igual à que o app copiou) e o app mudou. */
    fun shouldReplace(userText: String, copiedHash: String?, bundledText: String): Boolean =
        copiedHash != null && hash(userText) == copiedHash && userText != bundledText
}
