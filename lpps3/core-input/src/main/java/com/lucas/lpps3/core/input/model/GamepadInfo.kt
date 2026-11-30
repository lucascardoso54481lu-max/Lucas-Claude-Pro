package com.lucas.lpps3.core.input.model

data class GamepadInfo(
    val deviceId: Int,
    val descriptor: String,
    val name: String,
    val vendorId: Int,
    val productId: Int,
    val family: GamepadFamily,
)
