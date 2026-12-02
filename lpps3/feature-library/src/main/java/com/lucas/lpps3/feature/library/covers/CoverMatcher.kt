package com.lucas.lpps3.feature.library.covers

import java.text.Normalizer

/**
 * Acha a capa pelo nome do jogo, mesmo quando o arquivo não segue o padrão do catálogo:
 * ignora maiúsculas, acentos, pontuação, tags "(USA)"/"[!]", número de lançamento ("1986 - "),
 * artigo "The", palavras como "Version", e trata II = 2. Aceita nome sem subtítulo
 * ("Donkey Kong Country 2" → "... 2 - Diddy's Kong Quest") e abreviado ("Zelda Minish Cap").
 * Entre versões, prefere o mesmo disco, depois USA, World, Europa, Brasil e a versão sem revisão.
 */
object CoverMatcher {
    private val tags = Regex("""\s*[(\[][^)\]]*[)\]]""")
    private val marks = Regex("""\p{Mn}+""")
    private val nonAlnum = Regex("""[^a-z0-9]+""")
    private val releaseNumber = Regex("""^\d{3,5}\s*-\s*""")
    private val disc = Regex("""disc\s*(\d+)""", RegexOption.IGNORE_CASE)
    private val roman = mapOf("ii" to "2", "iii" to "3", "iv" to "4", "v" to "5", "vi" to "6", "vii" to "7", "viii" to "8", "ix" to "9")
    private val stop = setOf("the", "a", "an", "of", "and", "version", "edition")
    private const val FUZZY_MIN = 0.8
    private const val MAX_EXTRA_WORDS = 3

    private class Entry(val name: String, val words: List<String>, val mainWords: List<String>) {
        val key = words.joinToString("")
        val mainKey = mainWords.joinToString("")
        val tokens = words.toSet()
    }

    /** Lista de capas já normalizada (prepare uma vez por sistema). */
    class Prepared internal constructor(internal val names: Set<String>, internal val entries: List<Any>)

    fun prepare(index: List<String>): Prepared = Prepared(index.toSet(), index.map(::entry))

    /** Nome da capa (da lista) para o arquivo, ou null se nenhuma for parecida o bastante. */
    fun match(fileName: String, index: List<String>): String? = match(fileName, prepare(index))

    @Suppress("UNCHECKED_CAST")
    fun match(fileName: String, prepared: Prepared): String? {
        val base = fileName.substringBeforeLast('.').replace(releaseNumber, "")
        if (base in prepared.names) return base
        val userDisc = discOf(base)
        val user = entry(base)
        if (user.words.isEmpty()) return null
        val entries = prepared.entries as List<Entry>

        // 1) mesmo nome normalizado, ou o mesmo nome sem o subtítulo do catálogo.
        val same = entries.filter { it.key == user.key || it.mainKey == user.key }
        if (same.isNotEmpty()) return best(same, userDisc) { if (it.key == user.key) 0 else 1 }

        // 2) nome abreviado: todas as palavras do arquivo estão no nome do catálogo.
        if (user.tokens.size >= 2) {
            // Um número a mais é outro jogo da série ("Pokemon Black" ≠ "Pokemon Black 2").
            val sub = entries.filter {
                it.tokens.containsAll(user.tokens) && it.tokens.size - user.tokens.size <= MAX_EXTRA_WORDS &&
                    (it.tokens - user.tokens).none { w -> w.all(Char::isDigit) } &&
                    inOrder(user.words, it.words)
            }
            if (sub.isNotEmpty()) return best(sub, userDisc) { it.tokens.size - user.tokens.size }
        }

        // 3) quase igual (uma palavra diferente).
        val scored = entries.map { it to jaccard(user.tokens, it.tokens) }.filter { it.second >= FUZZY_MIN }
        val top = scored.maxOfOrNull { it.second } ?: return null
        return best(scored.filter { it.second == top }.map { it.first }, userDisc) { 0 }
    }

    /** As palavras do arquivo aparecem nessa ordem no nome do catálogo ("Super Metroid" ≠ "Metroid - Super Zero Mission"). */
    private fun inOrder(small: List<String>, big: List<String>): Boolean {
        var i = 0
        for (w in big) if (i < small.size && w == small[i]) i++
        return i == small.size
    }

    private fun entry(name: String): Entry {
        val cleaned = clean(name)
        val main = cleaned.substringBefore(" - ")
        return Entry(name, words(cleaned), words(main))
    }

    private fun clean(name: String): String {
        var s = Normalizer.normalize(name.replace(tags, ""), Normalizer.Form.NFD).replace(marks, "")
            .lowercase().replace('_', ' ').replace("&", " and ").trim()
        s = s.replace(", the", "")
        if (s.startsWith("the ")) s = s.removePrefix("the ")
        return s
    }

    private fun words(s: String): List<String> =
        s.split(nonAlnum).filter { it.isNotEmpty() }.map { roman[it] ?: it }.filterNot { it in stop }

    private fun jaccard(a: Set<String>, b: Set<String>): Double =
        if (a.isEmpty() || b.isEmpty()) 0.0 else a.intersect(b).size.toDouble() / a.union(b).size

    private fun discOf(name: String): Int? = disc.find(name)?.groupValues?.get(1)?.toIntOrNull()

    private fun best(candidates: List<Entry>, userDisc: Int?, closeness: (Entry) -> Int): String =
        candidates.minWith(
            compareBy<Entry>(
                { discScore(userDisc, discOf(it.name)) },
                { rank(it.name) },
                { closeness(it) },
                { it.name.length },
            ),
        ).name

    /** Mesmo disco do arquivo; sem disco no arquivo, prefere capa sem disco ou do disco 1. */
    private fun discScore(user: Int?, candidate: Int?): Int = when {
        user != null -> if (candidate == user) 0 else 1
        candidate == null || candidate == 1 -> 0
        else -> 1
    }

    private fun rank(name: String): Int {
        val t = tags.findAll(name).joinToString(" ") { it.value.lowercase() }
        val region = when {
            "usa" in t -> 0
            "world" in t -> 1
            "europe" in t -> 2
            "brazil" in t -> 3
            "japan" in t -> 5
            else -> 4
        }
        val penalty = listOf("beta", "proto", "demo", "sample", "hack", "pirate", "unl", "alternate", "kiosk").count { it in t } * 10 +
            (if ("rev" in t) 1 else 0)
        return region + penalty
    }
}
