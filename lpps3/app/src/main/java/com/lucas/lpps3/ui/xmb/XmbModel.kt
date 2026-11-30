package com.lucas.lpps3.ui.xmb

import com.lucas.lpps3.core.input.model.LauncherAction

enum class CategoryId { Games, Systems, Favorites, Recent, Settings, Exit }

data class XmbItem(
    val id: String,
    val title: String,
    val subtitle: String? = null,
    val coverUri: String? = null,
)

data class XmbCategory(val id: CategoryId, val title: String, val items: List<XmbItem>)

enum class MoveKind { Category, Item }

sealed interface XmbEffect {
    data class Activate(val category: CategoryId, val item: XmbItem) : XmbEffect
    data class Moved(val kind: MoveKind) : XmbEffect
}

data class XmbResult(val state: XmbState, val effect: XmbEffect?)

/** Estado da tela em cruz: categoria atual e o item focado de cada categoria. */
data class XmbState(
    val categories: List<XmbCategory>,
    val categoryIndex: Int = 0,
    val itemIndex: Map<CategoryId, Int> = emptyMap(),
) {
    val currentCategory: XmbCategory? get() = categories.getOrNull(categoryIndex)

    val focusedIndex: Int get() = currentCategory?.let { itemIndex[it.id] ?: 0 } ?: 0

    val focusedItem: XmbItem? get() = currentCategory?.items?.getOrNull(focusedIndex)
}

fun XmbState.selectCategory(index: Int): XmbState =
    copy(categoryIndex = index.coerceIn(0, (categories.size - 1).coerceAtLeast(0)))

fun XmbState.focusItem(index: Int): XmbState {
    val category = currentCategory ?: return this
    val clamped = index.coerceIn(0, (category.items.size - 1).coerceAtLeast(0))
    return copy(itemIndex = itemIndex + (category.id to clamped))
}

fun XmbState.reduce(action: LauncherAction): XmbResult = when (action) {
    LauncherAction.Left, LauncherAction.PrevCategory -> moveCategory(-1)
    LauncherAction.Right, LauncherAction.NextCategory -> moveCategory(+1)
    LauncherAction.Up -> moveItem(focusedIndex - 1)
    LauncherAction.Down -> moveItem(focusedIndex + 1)
    LauncherAction.Back -> moveItem(0)
    LauncherAction.Confirm -> {
        val category = currentCategory
        val item = focusedItem
        XmbResult(this, if (category != null && item != null) XmbEffect.Activate(category.id, item) else null)
    }
    LauncherAction.Options, LauncherAction.Search -> XmbResult(this, null)
}

private fun XmbState.moveCategory(delta: Int): XmbResult {
    val next = selectCategory(categoryIndex + delta)
    return XmbResult(next, if (next.categoryIndex != categoryIndex) XmbEffect.Moved(MoveKind.Category) else null)
}

private fun XmbState.moveItem(target: Int): XmbResult {
    val next = focusItem(target)
    return XmbResult(next, if (next.focusedIndex != focusedIndex) XmbEffect.Moved(MoveKind.Item) else null)
}
