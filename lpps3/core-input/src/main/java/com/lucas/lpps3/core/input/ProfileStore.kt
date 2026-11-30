package com.lucas.lpps3.core.input

import kotlinx.coroutines.flow.Flow

/** Perfis de botões salvos, um por controle (pelo descriptor do InputDevice). */
interface ProfileStore {
    fun profile(descriptor: String): Flow<ButtonProfile?>
    suspend fun save(descriptor: String, profile: ButtonProfile)
    suspend fun clear(descriptor: String)
}
