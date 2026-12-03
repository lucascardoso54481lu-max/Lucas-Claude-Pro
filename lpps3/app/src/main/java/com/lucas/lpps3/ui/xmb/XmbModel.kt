package com.lucas.lpps3.ui.xmb

import com.lucas.lpps3.core.input.model.LauncherAction

enum class CategoryId { Users, Games, Systems, Favorites, Recent, Photos, Settings, Exit }

enum class ItemKind { Game, System, Setting, Action }

data class XmbItem(
    val id: String,
    val title: String,
    val subtitle: String? = null,
    val kind: ItemKind = ItemKind.Action,
    val isFavorite: Boolean = false,
    /** Chave de ordenação da lista (sem artigo/acento); o salto por letra usa a mesma. */
    val sortKey: String? = null,
    /** Ícone próprio (grupos de Configurações e seus itens). */
    val iconKey: String? = null,
)

/** Lista aberta dentro de um item (ex.: os jogos de um sistema). */
data class SubList(val parentItemId: String, val title: String, val items: List<XmbItem>, val focused: Int = 0)

data class XmbCategory(val id: CategoryId, val title: String, val items: List<XmbItem>)

enum class MoveKind { Category, Item }

sealed interface XmbEffect {
    data class Activate(val category: CategoryId, val item: XmbItem) : XmbEffect
    data class Moved(val kind: MoveKind) : XmbEffect
    data class Options(val item: XmbItem) : XmbEffect
    data object Search : XmbEffect
    /** ◯/B no nível principal: abrir o assistente. */
    data object OpenAssistant : XmbEffect
    data class ToggleFavorite(val item: XmbItem) : XmbEffect
    data object CycleSort : XmbEffect
}

data class XmbResult(val state: XmbState, val effect: XmbEffect?)

/** Estado da tela em cruz: categoria atual e o item focado de cada categoria. */
data class XmbState(
    val categories: List<XmbCategory>,
    /** Começa em Jogos (Usuários fica antes, como na XMB). */
    val categoryIndex: Int = categories.indexOfFirst { it.id == CategoryId.Games }.coerceAtLeast(0),
    val itemIndex: Map<CategoryId, Int> = emptyMap(),
    val subList: SubList? = null,
) {
    val currentCategory: XmbCategory? get() = categories.getOrNull(categoryIndex)

    /** Itens visíveis agora: os da sub-lista aberta ou os da categoria. */
    val visibleItems: List<XmbItem> get() = subList?.items ?: currentCategory?.items.orEmpty()

    val focusedIndex: Int get() = subList?.focused ?: currentCategory?.let { itemIndex[it.id] ?: 0 } ?: 0

    val focusedItem: XmbItem? get() = visibleItems.getOrNull(focusedIndex)
}

fun XmbState.drillDown(sub: SubList): XmbState = copy(subList = sub)

fun XmbState.drillUp(): XmbState = copy(subList = null)

fun XmbState.selectCategory(index: Int): XmbState =
    copy(categoryIndex = index.coerceIn(0, (categories.size - 1).coerceAtLeast(0)))

fun XmbState.focusItem(index: Int): XmbState {
    subList?.let { sub ->
        return copy(subList = sub.copy(focused = index.coerceIn(0, (sub.items.size - 1).coerceAtLeast(0))))
    }
    val category = currentCategory ?: return this
    val clamped = index.coerceIn(0, (category.items.size - 1).coerceAtLeast(0))
    return copy(itemIndex = itemIndex + (category.id to clamped))
}

fun XmbState.reduce(action: LauncherAction): XmbResult = when (action) {
    LauncherAction.Left, LauncherAction.PrevCategory -> drillUp().moveCategory(-1, force = subList != null)
    LauncherAction.Right, LauncherAction.NextCategory -> drillUp().moveCategory(+1, force = subList != null)
    LauncherAction.Up -> moveItem(focusedIndex - 1)
    LauncherAction.Down -> moveItem(focusedIndex + 1)
    // Dentro de uma sub-lista, ◯/B volta; no nível principal, abre o assistente.
    LauncherAction.Back ->
        if (subList != null) XmbResult(drillUp(), XmbEffect.Moved(MoveKind.Item)) else XmbResult(this, XmbEffect.OpenAssistant)
    LauncherAction.Favorite -> XmbResult(this, focusedItem?.takeIf { it.kind == ItemKind.Game }?.let { XmbEffect.ToggleFavorite(it) })
    LauncherAction.Confirm -> {
        val category = currentCategory
        val item = focusedItem
        XmbResult(this, if (category != null && item != null) XmbEffect.Activate(category.id, item) else null)
    }
    // Start: opções do jogo ou do usuário focado.
    LauncherAction.Options -> XmbResult(
        this,
        focusedItem?.takeIf { it.kind == ItemKind.Game || it.id.startsWith(XmbCatalog.USER_PREFIX + "p") }?.let { XmbEffect.Options(it) },
    )
    LauncherAction.Search -> XmbResult(this, XmbEffect.Search)
    LauncherAction.Sort -> XmbResult(this, XmbEffect.CycleSort)
    // Abrir o assistente é com a navegação (fica por cima da XMB).
    LauncherAction.Assistant, LauncherAction.Voice -> XmbResult(this, null)
}

/** Pula para o primeiro item que começa com [letter] (ou o seguinte; '#' = números e símbolos). */
fun XmbState.jumpToLetter(letter: Char): XmbResult {
    val items = visibleItems
    if (items.isEmpty()) return XmbResult(this, null)
    val target = letter.uppercaseChar()
    val index = items.indexOfFirst { initialOf(it.sortKey ?: it.title) >= target }.let { if (it < 0) items.size - 1 else it }
    return moveItem(index)
}

fun initialOf(title: String): Char {
    val first = java.text.Normalizer.normalize(title.trim().take(1), java.text.Normalizer.Form.NFD)
        .firstOrNull()?.uppercaseChar() ?: return '#'
    return if (first in 'A'..'Z') first else '#'
}

private fun XmbState.moveCategory(delta: Int, force: Boolean = false): XmbResult {
    val next = selectCategory(categoryIndex + delta)
    val moved = next.categoryIndex != categoryIndex || force
    return XmbResult(next, if (moved) XmbEffect.Moved(MoveKind.Category) else null)
}

private fun XmbState.moveItem(target: Int): XmbResult {
    val next = focusItem(target)
    return XmbResult(next, if (next.focusedIndex != focusedIndex) XmbEffect.Moved(MoveKind.Item) else null)
}
