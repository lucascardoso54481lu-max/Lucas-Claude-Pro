package com.lucas.lpps3.core.input.model

/** Ações que a interface do LPPS3 entende. A UI nunca recebe eventos crus de controle. */
enum class LauncherAction {
    Up, Down, Left, Right, Confirm, Back, Options, Search, PrevCategory, NextCategory,
    /** Abre o assistente (segurar Select ou L3). */
    Assistant,
    /** Falar com o assistente (Y / △). */
    Voice,
    /** Favoritar / desfavoritar o jogo focado (X / □). */
    Favorite,
    /** Troca a ordem da lista de jogos (R2). */
    Sort,
}
