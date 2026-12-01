package com.lucas.lpps3.feature.library.covers

import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Test

class ThumbnailIndexTest {
    @Test fun findsBoxartsTreeSha() = assertEquals(
        "abc123",
        ThumbnailIndex.boxartsSha("""{"sha":"root","tree":[{"path":"Named_Logos","type":"tree","sha":"x"},{"path":"Named_Boxarts","type":"tree","sha":"abc123"}],"truncated":false}"""),
    )

    @Test fun listsPngNamesWithoutExtension() = assertEquals(
        listOf("Super Mario World (USA)", "Chrono Trigger (USA)"),
        ThumbnailIndex.names("""{"tree":[{"path":"Super Mario World (USA).png","type":"blob"},{"path":"readme.txt","type":"blob"},{"path":"Chrono Trigger (USA).png","type":"blob"}]}"""),
    )

    @Test fun garbageIsNull() = assertNull(ThumbnailIndex.boxartsSha("rate limit"))
}
