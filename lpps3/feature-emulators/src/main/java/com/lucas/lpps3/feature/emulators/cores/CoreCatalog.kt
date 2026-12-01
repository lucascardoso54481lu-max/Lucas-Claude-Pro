package com.lucas.lpps3.feature.emulators.cores

/** Quão bem o núcleo roda no Mi 9T Pro (Snapdragon 855). */
enum class Fit { Good, Partial }

/** Arquivo de BIOS que o núcleo usa. O usuário fornece; a launcher nunca baixa. */
data class BiosReq(val fileName: String, val required: Boolean, val note: String)

/** Núcleo libretro oficial (buildbot do libretro, ARM64). */
data class CoreDef(
    val id: String,
    val name: String,
    val systems: List<String>,
    val fit: Fit,
    val notes: String,
    private val bios: Map<String, List<BiosReq>> = emptyMap(),
    /** Opções do núcleo passadas ao abrir o jogo (chaves conferidas no código-fonte do núcleo). */
    val variables: Map<String, String> = emptyMap(),
) {
    val url: String = "$BUILDBOT/${id}_libretro_android.so.zip"
    val fileName: String = "${id}_libretro_android.so"

    fun biosFor(system: String): List<BiosReq> = bios[system].orEmpty()

    companion object {
        const val BUILDBOT = "https://buildbot.libretro.com/nightly/android/latest/arm64-v8a"
    }
}

/**
 * Núcleos por sistema, recomendado primeiro. Lista conferida no buildbot oficial em 2026-11-30.
 */
object CoreCatalog {
    private val ps1Bios = listOf(
        BiosReq("scph5501.bin", required = true, note = "BIOS americana do PS1 (ou scph5500.bin japonesa / scph5502.bin europeia)"),
    )
    private val segaCdBios = listOf(
        BiosReq("bios_CD_U.bin", required = true, note = "BIOS americana do Sega CD (ou bios_CD_E.bin / bios_CD_J.bin)"),
    )

    val all: List<CoreDef> = listOf(
        CoreDef("fceumm", "FCEUmm", listOf("NES"), Fit.Good, "Preciso e leve; o padrão do RetroArch para NES."),
        CoreDef("snes9x", "Snes9x", listOf("SNES"), Fit.Good, "O núcleo de SNES mais compatível e rápido no Android."),
        CoreDef(
            "gambatte", "Gambatte", listOf("GB", "GBC"), Fit.Good, "Muito preciso para Game Boy e Game Boy Color.",
            mapOf("GB" to listOf(BiosReq("gb_bios.bin", false, "Opcional")), "GBC" to listOf(BiosReq("gbc_bios.bin", false, "Opcional"))),
        ),
        CoreDef(
            "mgba", "mGBA", listOf("GBA", "GB", "GBC"), Fit.Good, "O melhor núcleo de GBA; também roda GB/GBC.",
            mapOf("GBA" to listOf(BiosReq("gba_bios.bin", false, "Opcional; o mGBA tem BIOS própria"))),
        ),
        CoreDef(
            "melondsds", "melonDS DS", listOf("NDS"), Fit.Good, "Versão nova do melonDS para libretro. Abre com as duas telas lado a lado (horizontal).",
            mapOf("NDS" to listOf(BiosReq("bios7.bin", false, "Opcional (funciona com BIOS livre)"), BiosReq("bios9.bin", false, "Opcional"), BiosReq("firmware.bin", false, "Opcional"))),
            variables = mapOf("melonds_number_of_screen_layouts" to "1", "melonds_screen_layout1" to "left-right"),
        ),
        CoreDef(
            "melonds", "melonDS", listOf("NDS"), Fit.Good, "Núcleo clássico do melonDS. Abre com as duas telas lado a lado (horizontal).",
            mapOf("NDS" to listOf(BiosReq("bios7.bin", false, "Opcional"), BiosReq("bios9.bin", false, "Opcional"), BiosReq("firmware.bin", false, "Opcional"))),
            variables = mapOf("melonds_screen_layout" to "Left/Right"),
        ),
        CoreDef("citra", "Citra", listOf("N3DS"), Fit.Partial, "3DS pesado: no Snapdragon 855 só parte dos jogos roda bem. Jogos precisam estar descriptografados. Para mais desempenho, use o app Azahar."),
        CoreDef("mupen64plus_next_gles3", "Mupen64Plus-Next", listOf("N64"), Fit.Good, "O núcleo de N64 mais completo do libretro."),
        CoreDef("swanstation", "SwanStation", listOf("PS1"), Fit.Good, "Baseado no DuckStation: rápido, preciso, com upscale. Precisa da BIOS.", mapOf("PS1" to ps1Bios)),
        CoreDef(
            "pcsx_rearmed", "PCSX ReARMed", listOf("PS1"), Fit.Good, "Muito leve e funciona sem BIOS (tem BIOS própria).",
            mapOf("PS1" to listOf(BiosReq("scph1001.bin", false, "Opcional; melhora a compatibilidade"))),
        ),
        CoreDef("ppsspp", "PPSSPP", listOf("PSP"), Fit.Good, "Núcleo do PPSSPP. Sem os arquivos de fonte do PPSSPP alguns menus podem aparecer sem texto; o app PPSSPP não tem esse limite."),
        CoreDef(
            "genesis_plus_gx", "Genesis Plus GX", listOf("MegaDrive", "MasterSystem", "GameGear", "SG1000", "SegaCD"), Fit.Good,
            "Um núcleo para Mega Drive, Master System, Game Gear, SG-1000 e Sega CD.", mapOf("SegaCD" to segaCdBios),
        ),
        CoreDef(
            "picodrive", "PicoDrive", listOf("Sega32X", "MegaDrive", "MasterSystem", "SegaCD"), Fit.Good,
            "O único com 32X; também roda Mega Drive, Master System e Sega CD.", mapOf("SegaCD" to segaCdBios),
        ),
        CoreDef(
            "yabasanshiro", "YabaSanshiro", listOf("Saturn"), Fit.Good, "Saturn rápido; roda a maioria dos jogos no Snapdragon 855.",
            mapOf("Saturn" to listOf(BiosReq("saturn_bios.bin", false, "Opcional; tem BIOS própria, mas a real melhora a compatibilidade"))),
        ),
        CoreDef(
            "mednafen_saturn", "Beetle Saturn", listOf("Saturn"), Fit.Partial, "O Saturn mais preciso, mas pesado demais para muitos jogos no Snapdragon 855.",
            mapOf("Saturn" to listOf(BiosReq("sega_101.bin", true, "BIOS japonesa"), BiosReq("mpr-17933.bin", true, "BIOS americana/europeia"))),
        ),
        CoreDef(
            "flycast", "Flycast", listOf("Dreamcast"), Fit.Good, "Dreamcast estável e rápido.",
            mapOf("Dreamcast" to listOf(BiosReq("dc/dc_boot.bin", false, "Opcional; recomendado"), BiosReq("dc/dc_flash.bin", false, "Opcional"))),
        ),
    )

    private val order: Map<String, List<String>> = mapOf(
        "NES" to listOf("fceumm"),
        "SNES" to listOf("snes9x"),
        "GB" to listOf("gambatte", "mgba"),
        "GBC" to listOf("gambatte", "mgba"),
        "GBA" to listOf("mgba"),
        "NDS" to listOf("melondsds", "melonds"),
        "N3DS" to listOf("citra"),
        "N64" to listOf("mupen64plus_next_gles3"),
        "PS1" to listOf("swanstation", "pcsx_rearmed"),
        "PSP" to listOf("ppsspp"),
        "SG1000" to listOf("genesis_plus_gx"),
        "MasterSystem" to listOf("genesis_plus_gx", "picodrive"),
        "GameGear" to listOf("genesis_plus_gx"),
        "MegaDrive" to listOf("genesis_plus_gx", "picodrive"),
        "SegaCD" to listOf("genesis_plus_gx", "picodrive"),
        "Sega32X" to listOf("picodrive"),
        "Saturn" to listOf("yabasanshiro", "mednafen_saturn"),
        "Dreamcast" to listOf("flycast"),
    )

    fun byId(id: String): CoreDef? = all.firstOrNull { it.id == id }

    /** Núcleos do sistema, o recomendado primeiro. */
    fun forSystem(system: String): List<CoreDef> = order[system].orEmpty().mapNotNull(::byId)
}
