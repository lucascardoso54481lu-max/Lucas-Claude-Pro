package com.lucas.lpps3.feature.library.covers

import java.text.Normalizer

/**
 * Acha a capa pelo nome do jogo, mesmo quando o arquivo não segue o padrão do catálogo:
 * ignora maiúsculas, acentos, pontuação, tags "(USA)", artigo "The" e números romanos (II = 2).
 * Entre várias versões, prefere USA, World, Europa, Brasil e a versão sem revisão.
 */
object CoverMatcher {
    private val tags = Regex("""\s*[(\[][^)\]]*[)\]]""")
    private val marks = Regex("""\p{Mn}+""")
    private val nonAlnum = Regex("""[^a-z0-9]+""")
    private val roman = mapOf("ii" to "2", "iii" to "3", "iv" to "4", "v" to "5", "vi" to "6", "vii" to "7", "viii" to "8", "ix" to "9")
    private val stop = setOf("the", "a", "an", "of", "and")
    private const val FUZZY_MIN = 0.8

    /** Nome da capa (da lista) para o arquivo, ou null se nenhuma for parecida o bastante. */
    fun match(fileName: String, index: List<String>): String? {
        val base = fileName.substringBeforeLast('.')
        if (base in index) return base
        val key = key(base)
        val same = index.filter { key(it) == key }
        if (same.isNotEmpty()) return best(same)

        val tokens = tokens(base)
        if (tokens.isEmpty()) return null
        val scored = index.map { it to jaccard(tokens, tokens(it)) }.filter { it.second >= FUZZY_MIN }
        val top = scored.maxOfOrNull { it.second } ?: return null
        return best(scored.filter { it.second == top }.map { it.first })
    }

    private fun words(name: String): List<String> {
        var s = Normalizer.normalize(name.replace(tags, ""), Normalizer.Form.NFD).replace(marks, "")
            .lowercase().replace('_', ' ').replace("&", " and ").trim()
        s = s.replace(", the", "")
        if (s.startsWith("the ")) s = s.removePrefix("the ")
        return s.split(nonAlnum).filter { it.isNotEmpty() }.map { roman[it] ?: it }
    }

    private fun key(name: String) = words(name).joinToString("")

    private fun tokens(name: String) = words(name).filterNot { it in stop }.toSet()

    private fun jaccard(a: Set<String>, b: Set<String>): Double =
        if (a.isEmpty() || b.isEmpty()) 0.0 else a.intersect(b).size.toDouble() / a.union(b).size

    private fun best(candidates: List<String>): String = candidates.minWith(compareBy<String>({ rank(it) }, { it.length }))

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
        val penalty = listOf("beta", "proto", "demo", "sample", "hack", "pirate", "unl").count { it in t } * 10 +
            (if ("rev" in t) 1 else 0)
        return region + penalty
    }
}
