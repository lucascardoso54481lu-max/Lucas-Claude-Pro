package com.lucas.lpps3.manager

import android.widget.Toast
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.lucas.lpps3.feature.emulators.apps.AppState
import com.lucas.lpps3.feature.emulators.cores.BiosReq
import com.lucas.lpps3.feature.emulators.cores.CoreState
import com.lucas.lpps3.feature.emulators.cores.EngineChoice

private val Panel = Color(0xE6101420)
private val Warn = Color(0xFFFFB74D)

/** Gerenciador de Emuladores: consoles à esquerda, emuladores e BIOS à direita. */
@Composable
fun ManagerScreen(onBack: () -> Unit, vm: ManagerViewModel = hiltViewModel()) {
    val context = LocalContext.current
    val ui by vm.ui.collectAsStateWithLifecycle()
    val coreStates by vm.coreStates.collectAsStateWithLifecycle()
    val appStates by vm.appStates.collectAsStateWithLifecycle()
    var biosTarget by remember { mutableStateOf<BiosReq?>(null) }
    val pickBios = rememberLauncherForActivityResult(ActivityResultContracts.OpenDocument()) { uri ->
        val req = biosTarget
        if (uri != null && req != null) vm.importBios(req, uri)
        biosTarget = null
    }

    LaunchedEffect(vm) { vm.collectInput() }
    LaunchedEffect(vm) { vm.messages.collect { Toast.makeText(context, it, Toast.LENGTH_LONG).show() } }
    LaunchedEffect(vm) { vm.back.collect { onBack() } }
    LaunchedEffect(vm) { vm.pickBios.collect { biosTarget = it; pickBios.launch(arrayOf("*/*")) } }

    val console = ManagerModel.consoles[ui.consoleIndex]
    val options = ManagerModel.options(console.system)
    val bios = vm.bios()

    Box(Modifier.fillMaxSize()) {
        Row(Modifier.fillMaxSize().padding(horizontal = 28.dp, vertical = 20.dp), horizontalArrangement = Arrangement.spacedBy(24.dp)) {
            // Consoles
            val listState = rememberLazyListState()
            LaunchedEffect(ui.consoleIndex) { listState.animateScrollToItem((ui.consoleIndex - 3).coerceAtLeast(0)) }
            Column(Modifier.width(250.dp).fillMaxHeight()) {
                Text("Gerenciador de Emuladores", color = Color.White, fontSize = 20.sp, fontWeight = FontWeight.Light)
                Spacer(Modifier.height(10.dp))
                LazyColumn(state = listState) {
                    itemsIndexed(ManagerModel.consoles) { i, c ->
                        if (i == 0 || ManagerModel.consoles[i - 1].manufacturer != c.manufacturer) {
                            Text(c.manufacturer, color = Color.White.copy(alpha = 0.55f), fontSize = 13.sp, modifier = Modifier.padding(top = 8.dp, bottom = 2.dp))
                        }
                        val focused = i == ui.consoleIndex
                        val installed = com.lucas.lpps3.feature.emulators.cores.CoreCatalog.forSystem(c.system).any { coreStates[it.id] is CoreState.Installed || coreStates[it.id] is CoreState.UpdateAvailable }
                        Row(
                            Modifier.fillMaxWidth()
                                .background(if (focused) Color.White.copy(alpha = if (ui.column == 0) 0.16f else 0.08f) else Color.Transparent, RoundedCornerShape(8.dp))
                                .clickable { vm.selectConsole(i) }
                                .padding(horizontal = 10.dp, vertical = 7.dp),
                            verticalAlignment = Alignment.CenterVertically,
                        ) {
                            Text(c.name, color = Color.White, fontSize = 16.sp, modifier = Modifier.weight(1f), maxLines = 1, overflow = TextOverflow.Ellipsis)
                            if (installed) Text("●", color = Color(0xFF81C784), fontSize = 12.sp)
                        }
                    }
                }
            }

            // Emuladores e BIOS do console
            LazyColumn(Modifier.weight(1f).fillMaxHeight(), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                item { Text(console.name, color = Color.White, fontSize = 24.sp, fontWeight = FontWeight.Light) }
                itemsIndexed(options) { i, o ->
                    val focused = ui.column == 1 && i == ui.rowIndex
                    val default = ui.defaults[console.system]
                    val isDefault = when (o.kind) {
                        OptionKind.Core -> default == EngineChoice.CORE_PREFIX + o.id || (default == null && o.recommended)
                        OptionKind.App -> default == o.id
                    }
                    OptionCard(
                        o, focused, isDefault,
                        coreState = if (o.kind == OptionKind.Core) coreStates[o.id] else null,
                        appState = if (o.kind == OptionKind.App) appStates[o.id] else null,
                        size = ui.sizes[o.id],
                        onClick = { vm.tapRow(i) },
                    )
                }
                if (bios.isNotEmpty()) {
                    item { Text("BIOS (você fornece; a launcher nunca baixa)", color = Color.White.copy(alpha = 0.7f), fontSize = 14.sp, modifier = Modifier.padding(top = 6.dp)) }
                    itemsIndexed(bios) { j, b ->
                        val idx = options.size + j
                        val focused = ui.column == 1 && idx == ui.rowIndex
                        Row(
                            Modifier.fillMaxWidth()
                                .background(if (focused) Color.White.copy(alpha = 0.14f) else Panel.copy(alpha = 0.5f), RoundedCornerShape(10.dp))
                                .clickable { vm.tapRow(idx) }
                                .padding(12.dp),
                            verticalAlignment = Alignment.CenterVertically,
                        ) {
                            Column(Modifier.weight(1f)) {
                                Text(b.req.fileName, color = Color.White, fontSize = 15.sp)
                                Text(b.req.note, color = Color.White.copy(alpha = 0.65f), fontSize = 12.sp)
                            }
                            Text(
                                when {
                                    b.found -> "Encontrada"
                                    b.req.required -> "Falta (obrigatória)"
                                    else -> "Opcional"
                                },
                                color = if (!b.found && b.req.required) Warn else Color.White.copy(alpha = 0.8f),
                                fontSize = 13.sp,
                            )
                        }
                    }
                } else {
                    item { Text("Este console funciona sem BIOS externa.", color = Color.White.copy(alpha = 0.6f), fontSize = 13.sp) }
                }
            }
        }

        // Ações do item focado
        ui.actions?.let { acts ->
            Box(Modifier.fillMaxSize().background(Color.Black.copy(alpha = 0.45f)).clickable { vm.closeActions() }) {
                Column(
                    Modifier.align(Alignment.CenterEnd).width(300.dp).fillMaxHeight().background(Panel).padding(24.dp),
                    verticalArrangement = Arrangement.spacedBy(6.dp, Alignment.CenterVertically),
                ) {
                    acts.forEachIndexed { i, a ->
                        val label = if (ui.rowIndex >= options.size) "Escolher arquivo" else a.label
                        Text(
                            label,
                            color = Color.White,
                            fontSize = 19.sp,
                            fontWeight = if (i == ui.actionIndex) FontWeight.Medium else FontWeight.Light,
                            modifier = Modifier
                                .background(if (i == ui.actionIndex) Color.White.copy(alpha = 0.14f) else Color.Transparent, RoundedCornerShape(8.dp))
                                .clickable { vm.tapAction(i) }
                                .padding(horizontal = 14.dp, vertical = 10.dp),
                        )
                    }
                }
            }
        }
    }
}

@Composable
private fun OptionCard(
    o: EmulatorOptionEntry,
    focused: Boolean,
    isDefault: Boolean,
    coreState: CoreState?,
    appState: AppState?,
    size: Long?,
    onClick: () -> Unit,
) {
    Column(
        Modifier.fillMaxWidth()
            .background(if (focused) Color.White.copy(alpha = 0.16f) else Panel.copy(alpha = 0.55f), RoundedCornerShape(12.dp))
            .clickable(onClick = onClick)
            .padding(14.dp),
        verticalArrangement = Arrangement.spacedBy(4.dp),
    ) {
        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            Text(o.name, color = Color.White, fontSize = 18.sp, fontWeight = FontWeight.Medium)
            Tag(if (o.kind == OptionKind.Core) "Embutido" else "App")
            if (o.recommended) Tag("Recomendado")
            if (isDefault) Tag("Padrão")
            if (o.partial) Tag("Parcial no Snapdragon 855", Warn)
        }
        Text(o.notes, color = Color.White.copy(alpha = 0.72f), fontSize = 13.sp)
        val status = coreState?.let(ManagerModel::coreStatus) ?: appState?.let(ManagerModel::appStatus) ?: "Consultando…"
        val sizeText = size ?: (appState as? AppState.Available)?.size ?: (appState as? AppState.UpdateAvailable)?.size
        Text(
            status + (sizeText?.let { " · ${ManagerModel.size(it)}" } ?: ""),
            color = if (coreState is CoreState.Error || appState is AppState.Error || appState == AppState.Incompatible) Warn else Color.White.copy(alpha = 0.85f),
            fontSize = 13.sp,
        )
        val progress = (coreState as? CoreState.Downloading)?.progress ?: (appState as? AppState.Downloading)?.progress
        if (coreState is CoreState.Downloading || appState is AppState.Downloading) {
            LinearProgressIndicator(
                progress = { (progress?.percent ?: 0) / 100f },
                modifier = Modifier.fillMaxWidth().height(4.dp),
                color = Color.White,
                trackColor = Color.White.copy(alpha = 0.2f),
            )
            progress?.let {
                Text(
                    listOfNotNull(
                        it.percent?.let { p -> "$p%" },
                        it.total?.let { t -> "${ManagerModel.size(it.bytes)} de ${ManagerModel.size(t)}" },
                        it.bytesPerSecond.takeIf { s -> s > 0 }?.let(ManagerModel::speed),
                    ).joinToString(" · "),
                    color = Color.White.copy(alpha = 0.75f),
                    fontSize = 12.sp,
                )
            }
        }
    }
}

@Composable
private fun Tag(text: String, color: Color = Color.White) {
    Text(
        text,
        color = color,
        fontSize = 11.sp,
        modifier = Modifier.background(color.copy(alpha = 0.15f), RoundedCornerShape(6.dp)).padding(horizontal = 6.dp, vertical = 2.dp),
    )
}
