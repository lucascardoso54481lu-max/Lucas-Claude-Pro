package com.lucas.lpps3.core.input

import com.lucas.lpps3.core.input.model.GamepadFamily

object FamilyDetector {
    private const val VENDOR_SONY = 0x054C
    private const val VENDOR_MICROSOFT = 0x045E
    private const val VENDOR_NINTENDO = 0x057E

    fun detect(vendorId: Int, productId: Int, name: String): GamepadFamily {
        val n = name.lowercase()
        // Xbox antes de "wireless controller": "Xbox Wireless Controller" é Xbox.
        return when {
            vendorId == VENDOR_MICROSOFT || "xbox" in n || "x-box" in n -> GamepadFamily.Xbox
            vendorId == VENDOR_SONY || "wireless controller" in n || "dualshock" in n || "dualsense" in n ->
                GamepadFamily.PlayStation
            vendorId == VENDOR_NINTENDO || "pro controller" in n -> GamepadFamily.Nintendo
            else -> GamepadFamily.Generic
        }
    }
}
