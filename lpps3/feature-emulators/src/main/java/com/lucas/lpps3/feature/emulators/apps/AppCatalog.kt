package com.lucas.lpps3.feature.emulators.apps

/** De onde vem o APK oficial do app. */
sealed interface AppSource {
    /** Última release no GitHub oficial; o asset é escolhido por [assetPattern]. */
    data class GitHub(val repo: String, val assetPattern: Regex) : AppSource

    /** Página oficial de download (abre no navegador; o site não tem API de versões). */
    data class Page(val url: String) : AppSource

    /** Só existe na Play Store: abre a loja. */
    data class PlayStore(val url: String) : AppSource
}

data class AppDef(
    val id: String,
    val name: String,
    val packageName: String?,
    val systems: List<String>,
    val source: AppSource,
    val notes: String,
)

/**
 * Apps externos (alternativa ao motor embutido). Pacotes conferidos no código-fonte oficial
 * de cada projeto; repositórios e assets conferidos na API do GitHub em 2026-11-30.
 */
object AppCatalog {
    val all = listOf(
        AppDef(
            "azahar", "Azahar", "org.azahar_emu.azahar", listOf("N3DS"),
            AppSource.GitHub("azahar-emu/azahar", Regex("""azahar-android-vanilla-.*\.apk""")),
            "O melhor emulador de 3DS no Android (sucessor do Citra). Mais rápido que o núcleo embutido.",
        ),
        AppDef(
            "melonds", "melonDS", "me.magnum.melonds", listOf("NDS"),
            AppSource.GitHub("rafaelvcaetano/melonDS-android", Regex("""app-gitHub-prod-release\.apk""")),
            "App de DS com tela dupla ajustável e muitos recursos.",
        ),
        AppDef(
            "flycast", "Flycast", "com.flycast.emulator", listOf("Dreamcast"),
            AppSource.GitHub("flyinghead/flycast", Regex("""flycast-.*\.apk""")),
            "App de Dreamcast, código aberto e estável.",
        ),
        AppDef(
            "retroarch", "RetroArch", "com.retroarch.aarch64",
            listOf("NES", "SNES", "GB", "GBC", "GBA", "MegaDrive", "MasterSystem", "GameGear", "SG1000", "SegaCD", "Sega32X", "N64", "PS1", "PSP", "NDS", "Saturn", "Dreamcast"),
            AppSource.Page("https://www.retroarch.com/?page=platforms"),
            "Central com vários núcleos (a versão do site, 64 bits).",
        ),
        AppDef("ppsspp", "PPSSPP", "org.ppsspp.ppsspp", listOf("PSP"), AppSource.Page("https://www.ppsspp.org/download/"), "O emulador de PSP de referência."),
        AppDef(
            "duckstation", "DuckStation", "com.github.stenzek.duckstation", listOf("PS1"),
            AppSource.Page("https://www.duckstation.org/android/"),
            "O melhor app de PS1; a versão nova sai como beta no site oficial.",
        ),
        AppDef(
            "mupen64plus-fz", "Mupen64Plus FZ", "org.mupen64plusae.v3.fzurita", listOf("N64"),
            AppSource.PlayStore("https://play.google.com/store/apps/details?id=org.mupen64plusae.v3.fzurita"),
            "App de N64 mais usado; só na Play Store.",
        ),
        AppDef(
            "yabasanshiro2", "Yaba Sanshiro 2", null, listOf("Saturn"),
            AppSource.PlayStore("https://play.google.com/store/search?q=Yaba%20Sanshiro%202&c=apps"),
            "App de Saturn feito para o Snapdragon 855; só na Play Store.",
        ),
    )

    fun byId(id: String) = all.firstOrNull { it.id == id }

    fun forSystem(system: String) = all.filter { system in it.systems }
}
