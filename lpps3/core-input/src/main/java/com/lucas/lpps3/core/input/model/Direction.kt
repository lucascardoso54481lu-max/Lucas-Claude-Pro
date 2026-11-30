package com.lucas.lpps3.core.input.model

enum class Direction { Up, Down, Left, Right }

fun Direction.toAction(): LauncherAction = when (this) {
    Direction.Up -> LauncherAction.Up
    Direction.Down -> LauncherAction.Down
    Direction.Left -> LauncherAction.Left
    Direction.Right -> LauncherAction.Right
}
