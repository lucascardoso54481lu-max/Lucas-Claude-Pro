package com.lucas.lpps3.feature.library.domain

import org.junit.Assert.assertEquals
import org.junit.Test

class TitleCleanerTest {
    @Test fun displayStripsTags() = assertEquals("Super Jogo", TitleCleaner.display("Super Jogo (USA) [!].sfc"))
    @Test fun displayUnderscores() = assertEquals("Meu Jogo Legal", TitleCleaner.display("Meu_Jogo__Legal.nes"))
    @Test fun displayKeepsAccents() = assertEquals("Ação Total", TitleCleaner.display("Ação Total (Brazil).md"))
    @Test fun displayDiscTagRemoved() = assertEquals("Aventura", TitleCleaner.display("Aventura (Disc 1).cue"))
    @Test fun displayNeverEmpty() = assertEquals("(USA)", TitleCleaner.display("(USA).nes"))
    @Test fun thumbnailReplacesSpecials() = assertEquals("A_B_ C (USA)", TitleCleaner.thumbnailName("A&B: C (USA).nes"))
    @Test fun sortTitleIgnoresArticles() = assertEquals("legend of x", TitleCleaner.sortKey("The Legend of X"))

    // Revisão da etapa 4, item 3: acentos fora da chave de ordenação.
    @Test fun sortKeyStripsAccents() = assertEquals("ebano", TitleCleaner.sortKey("Ébano"))
}
