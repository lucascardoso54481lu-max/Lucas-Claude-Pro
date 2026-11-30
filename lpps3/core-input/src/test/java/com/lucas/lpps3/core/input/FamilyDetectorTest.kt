package com.lucas.lpps3.core.input

import com.lucas.lpps3.core.input.model.GamepadFamily
import org.junit.Assert.assertEquals
import org.junit.Test

class FamilyDetectorTest {
    @Test fun sonyVendor_isPlayStation() =
        assertEquals(GamepadFamily.PlayStation, FamilyDetector.detect(0x054C, 0x09CC, "Sony Interactive Entertainment Wireless Controller"))

    @Test fun bspD3Name_isPlayStation() =
        assertEquals(GamepadFamily.PlayStation, FamilyDetector.detect(0x0000, 0x0000, "Wireless Controller"))

    @Test fun microsoftVendor_isXbox() =
        assertEquals(GamepadFamily.Xbox, FamilyDetector.detect(0x045E, 0x0B13, "Xbox Wireless Controller"))

    @Test fun xboxName_isXbox() =
        assertEquals(GamepadFamily.Xbox, FamilyDetector.detect(0x1234, 0x0001, "Generic X-Box pad"))

    @Test fun nintendoVendor_isNintendo() =
        assertEquals(GamepadFamily.Nintendo, FamilyDetector.detect(0x057E, 0x2009, "Pro Controller"))

    @Test fun unknown_isGeneric() =
        assertEquals(GamepadFamily.Generic, FamilyDetector.detect(0x1234, 0x5678, "USB Gamepad"))
}
