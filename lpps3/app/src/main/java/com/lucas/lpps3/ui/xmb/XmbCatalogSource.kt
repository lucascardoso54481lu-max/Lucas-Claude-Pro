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
    /** Procura de novo a capa de todos os jogos pelo nome. Devolve a mensagem. */
    suspend fun findCovers(): String = ""
    /** Confere de novo o acesso à pasta (ao voltar para o app). */
    fun refresh()
    /** Ao voltar para o app: lê as pastas de novo (se faz tempo) e diz quantos jogos novos apareceram. */
    suspend fun autoRescan(): Int = 0
    /** Relatório da última busca de jogos, em linhas. */
    suspend fun scanReport(): List<String> = emptyList()
    /** Modo do analógico deste jogo, curto ("Setinha", "Nativo", "Os dois"). */
    suspend fun analogLabel(gameId: String, systemId: String): String = ""
    /** Troca o modo do analógico deste jogo e devolve o novo. */
    suspend fun cycleAnalog(gameId: String, systemId: String): String = ""
    /** Consoles com o modo do analógico (escolhido ou padrão), para "Analógico por console". */
    suspend fun analogSystems(): List<AnalogSystemRow> = emptyList()

    /** Guarda a pasta de capas e procura as capas nela; devolve a mensagem. */
    suspend fun setCoverFolder(treeUri: String): String = ""

    // ---- Perfis ----
    suspend fun selectProfile(id: String) = Unit
    /** Cria e já seleciona; devolve o id. */
    suspend fun createProfile(name: String): String = ""
    suspend fun renameProfile(id: String, name: String) = Unit
    suspend fun setProfileAvatar(id: String, avatar: Int) = Unit
    suspend fun deleteProfile(id: String) = Unit

    suspend fun emulatorSummary(): List<SystemEmulatorInfo>
    suspend fun emulatorChoices(systemId: String, gameId: String?): EmulatorChoices
    suspend fun setEmulator(target: EmulatorTarget, emulatorId: String?)
    suspend fun applySetting(key: String, value: String)
    /** Último jogo aberto (para voltar focado nele se o app foi fechado durante o jogo). */
    suspend fun lastLaunchedGameId(): String?
}

/** [override] = nome de AnalogMode escolhido para o console (null = padrão do console). */
data class AnalogSystemRow(val id: String, val name: String, val override: String?, val defaultLabel: String)

/** Fonte de exemplo, sem banco (testes e pré-visualização). */
object SampleCatalogSource : XmbCatalogSource {
    override val input: Flow<CatalogInput> = flowOf(SampleData.input())
    override suspend fun toggleFavorite(gameId: String) = Unit
    override suspend fun setCover(gameId: String, coverUri: String) = Unit
    override suspend fun setRomFolder(treeUri: String) = ""
    override suspend fun rescan() = ""
    override fun refresh() = Unit
    override suspend fun emulatorSummary() = emptyList<SystemEmulatorInfo>()
    override suspend fun emulatorChoices(systemId: String, gameId: String?) = EmulatorChoices(emptyList(), null)
    override suspend fun setEmulator(target: EmulatorTarget, emulatorId: String?) = Unit
    override suspend fun applySetting(key: String, value: String) = Unit
    override suspend fun lastLaunchedGameId(): String? = null
}
