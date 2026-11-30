package com.lucas.lpps3.ui.xmb

import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.flowOf

/** De onde a tela em cruz tira a biblioteca (Room no app, exemplo nos testes). */
interface XmbCatalogSource {
    val input: Flow<CatalogInput>
    suspend fun toggleFavorite(gameId: String)
    suspend fun setCover(gameId: String, coverUri: String)
    /** Pasta escolhida no seletor do Android (uri da árvore). Devolve a mensagem para o usuário. */
    suspend fun setRomFolder(treeUri: String): String
    suspend fun rescan(): String
    /** Confere de novo o acesso à pasta (ao voltar para o app). */
    fun refresh()
}

/** Fonte de exemplo, sem banco (testes e pré-visualização). */
object SampleCatalogSource : XmbCatalogSource {
    override val input: Flow<CatalogInput> = flowOf(SampleData.input())
    override suspend fun toggleFavorite(gameId: String) = Unit
    override suspend fun setCover(gameId: String, coverUri: String) = Unit
    override suspend fun setRomFolder(treeUri: String) = ""
    override suspend fun rescan() = ""
    override fun refresh() = Unit
}
