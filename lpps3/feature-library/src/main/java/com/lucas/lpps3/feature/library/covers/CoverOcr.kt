package com.lucas.lpps3.feature.library.covers

import com.lucas.lpps3.feature.library.domain.GameSystem
import com.lucas.lpps3.feature.library.domain.TitleCleaner
import java.text.Normalizer

/** Um jogo da biblioteca, para comparar com o texto lido numa capa. */
data class OcrGame(val uri: String, val fileName: String, val system: GameSystem)

/**
 * Descobre de qual jogo é uma capa pelo texto escrito nela (lido no celular, sem internet):
 * a faixa do console ("NINTENDO DS", "SUPER NINTENDO"…) limita os candidatos e o nome do jogo decide.
 */
object CoverOcr {
    private const val MIN_COVERAGE = 0.75

    private val stopWords = setOf("the", "a", "an", "of", "and", "version", "edition", "de", "do", "da", "e")
    private val romans = mapOf("ii" to "2", "iii" to "3", "iv" to "4", "vi" to "6", "vii" to "7", "viii" to "8", "ix" to "9")

    /** Faixas de console (sem espaço), na ordem de teste: as mais específicas primeiro. */
    private val banners: List<Pair<List<String>, GameSystem>> = listOf(
        listOf("gameboyadvance") to GameSystem.GBA,
        listOf("gameboycolor") to GameSystem.GBC,
        listOf("nintendo3ds") to GameSystem.N3DS,
        listOf("nintendods") to GameSystem.NDS,
        listOf("nintendo64") to GameSystem.N64,
        listOf("supernintendo", "superfamicom") to GameSystem.SNES,
        listOf("gameboy") to GameSystem.GB,
        listOf("nintendoentertainmentsystem", "famicom") to GameSystem.NES,
        listOf("playstationportable") to GameSystem.PSP,
        listOf("playstation") to GameSystem.PS1,
        listOf("segagenesis", "megadrive", "genesis") to GameSystem.MegaDrive,
        listOf("mastersystem") to GameSystem.MasterSystem,
        listOf("gamegear") to GameSystem.GameGear,
        listOf("dreamcast") to GameSystem.Dreamcast,
        listOf("segasaturn") to GameSystem.Saturn,
    )

    /** Palavras das faixas, tiradas antes de comparar o nome (o "SUPER" de "SUPER NINTENDO" não é do jogo). */
    private val bannerPhrases = listOf(
        listOf("super", "nintendo", "entertainment", "system"), listOf("super", "nintendo"), listOf("nintendo", "entertainment", "system"),
        listOf("game", "boy", "advance"), listOf("game", "boy", "color"), listOf("game", "boy"),
        listOf("nintendo", "ds"), listOf("nintendo", "3ds"), listOf("nintendo", "64"), listOf("nintendo"),
        listOf("sega", "genesis"), listOf("playstation"),
    )

    private fun tokens(text: String): List<String> =
        Normalizer.normalize(text.lowercase(), Normalizer.Form.NFD).replace(Regex("\\p{M}+"), "")
            .replace(Regex("[^a-z0-9]+"), " ").trim().split(' ').filter { it.isNotEmpty() }.map { romans[it] ?: it }

    fun consoleOf(text: String): GameSystem? {
        val joined = tokens(text).joinToString("")
        return banners.firstOrNull { (keys, _) -> keys.any { joined.contains(it) } }?.second
    }

    private fun family(s: GameSystem): Set<GameSystem> = when (s) {
        GameSystem.GB, GameSystem.GBC -> setOf(GameSystem.GB, GameSystem.GBC)
        else -> setOf(s)
    }

    private fun withoutBanners(t: List<String>): List<String> {
        val out = t.toMutableList()
        for (p in bannerPhrases) {
            var i = 0
            while (i + p.size <= out.size) {
                if (out.subList(i, i + p.size) == p) repeat(p.size) { out.removeAt(i) } else i++
            }
        }
        return out
    }

    /** Uri do jogo da capa, ou null se não der para ter certeza. */
    fun identify(text: String, games: List<OcrGame>): String? {
        val all = tokens(text)
        if (all.isEmpty()) return null
        val system = consoleOf(text)
        val words = withoutBanners(all)
        val set = words.toSet()
        val joined = words.joinToString("")
        val candidates = if (system == null) games else games.filter { it.system in family(system) }

        data class Score(val game: OcrGame, val matched: Int, val coverage: Double, val size: Int)
        val scores = candidates.mapNotNull { g ->
            val title = tokens(TitleCleaner.display(g.fileName)).filter { it !in stopWords }.distinct()
            if (title.isEmpty()) return@mapNotNull null
            if (title.size == 1 && title[0].length < 4) return@mapNotNull null
            fun present(t: String) = t in set || (t.length >= 3 && joined.contains(t))
            val matched = title.count(::present)
            val coverage = matched.toDouble() / title.size
            if (coverage < MIN_COVERAGE) return@mapNotNull null
            // Número logo depois de uma palavra do nome, que o nome não tem: é outro jogo da série ("Black 2").
            val sequel = words.indices.any { i ->
                i > 0 && words[i].length == 1 && words[i][0].isDigit() && words[i] !in title && words[i - 1] in title
            }
            if (sequel) null else Score(g, matched, coverage, title.size)
        }
        return scores.maxWithOrNull(compareBy<Score>({ it.matched }, { it.coverage }, { it.size }))?.game?.uri
    }
}
