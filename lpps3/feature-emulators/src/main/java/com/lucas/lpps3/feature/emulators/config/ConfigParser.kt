package com.lucas.lpps3.feature.emulators.config

import kotlinx.serialization.json.Json

object ConfigParser {
    private val json = Json {
        ignoreUnknownKeys = true
        isLenient = true
    }

    fun parse(text: String): Result<EmulatorConfig> = runCatching { json.decodeFromString<EmulatorConfig>(text) }
}
