package com.lucas.lpps3.launch

import android.app.Activity
import android.content.ActivityNotFoundException
import android.content.Intent
import android.net.Uri
import coil.imageLoader
import com.lucas.lpps3.feature.emulators.android.EmulatorRepository
import com.lucas.lpps3.feature.emulators.android.IntentFactory
import com.lucas.lpps3.feature.emulators.config.EmulatorDef
import com.lucas.lpps3.feature.emulators.launch.GameRef
import com.lucas.lpps3.feature.emulators.launch.LaunchPlan
import com.lucas.lpps3.feature.emulators.launch.LaunchPlanner
import com.lucas.lpps3.feature.emulators.launch.PlaySession
import com.lucas.lpps3.feature.emulators.select.EmulatorResolver
import com.lucas.lpps3.feature.emulators.select.Resolution
import com.lucas.lpps3.feature.emulators.cores.CoreCatalog
import com.lucas.lpps3.feature.emulators.cores.CoreManager
import com.lucas.lpps3.feature.emulators.cores.Engine
import com.lucas.lpps3.feature.emulators.cores.EngineChoice
import com.lucas.lpps3.feature.library.LibraryRepository
import com.lucas.lpps3.player.PlayerActivity

sealed interface LaunchOutcome {
    data class Started(val note: String? = null) : LaunchOutcome
    data class Message(val text: String) : LaunchOutcome
    data class OfferInstall(val emulator: EmulatorDef) : LaunchOutcome
    data object Ignored : LaunchOutcome
    /** Antes de abrir: mostrar como deixar o analógico como setinha no emulador de fora. */
    data class AnalogGuide(val gameUri: String, val emulatorName: String, val packageName: String, val steps: List<String>) : LaunchOutcome
}

/** Abre um jogo no emulador certo e registra o tempo jogado ao voltar. */
class GameLauncher(
    private val emulators: EmulatorRepository,
    private val library: LibraryRepository,
    private val session: PlaySession,
    private val clock: () -> Long,
    private val gameMode: GameMode? = null,
    private val cores: CoreManager? = null,
    private val analog: com.lucas.lpps3.core.input.analog.AnalogSettingsStore? = null,
    private val analogLog: com.lucas.lpps3.core.input.analog.AnalogLog? = null,
) {

    suspend fun launch(activity: Activity, gameUri: String, skipAnalogGuide: Boolean = false): LaunchOutcome {
        val game = library.byUri(gameUri) ?: return LaunchOutcome.Message("Jogo não encontrado. Procure os jogos de novo.")
        val systemName = game.system.name

        // 1) Núcleo embutido (roda dentro do LPPS3), se houver um instalado ou escolhido.
        if (cores != null) {
            val installed = CoreCatalog.all.map { it.id }.filter { cores.corePath(it) != null }.toSet()
            when (val engine = EngineChoice.decide(systemName, game.emulatorOverride, emulators.systemOverride(systemName), installed)) {
                is Engine.Core -> {
                    if (!session.start(game.uri)) return LaunchOutcome.Ignored
                    activity.imageLoader.memoryCache?.clear()
                    activity.startActivity(PlayerActivity.intent(activity, game.uri, game.fileName, systemName, engine.id))
                    gameMode?.enter()
                    return LaunchOutcome.Started()
                }
                is Engine.NeedCore -> {
                    val name = CoreCatalog.byId(engine.id)?.name ?: engine.id
                    return LaunchOutcome.Message("Baixe o núcleo $name no Gerenciador de Emuladores para jogar.")
                }
                Engine.External -> Unit
            }
        }

        val loaded = emulators.load()
        val config = loaded.config
        val system = game.system.name
        val resolution = EmulatorResolver.resolve(
            candidates = config.forSystem(system),
            gameOverride = game.emulatorOverride,
            systemOverride = emulators.systemOverride(system),
            installed = emulators.installedPackages(config),
        )
        val (emulator, note) = when (resolution) {
            Resolution.Unknown, is Resolution.NoneInstalled -> {
                val core = CoreCatalog.forSystem(systemName).firstOrNull()
                if (core != null) {
                    return LaunchOutcome.Message("Para jogar ${game.system.displayName}, baixe o núcleo ${core.name} no Gerenciador de Emuladores.")
                }
                if (resolution is Resolution.NoneInstalled) return LaunchOutcome.OfferInstall(resolution.suggested)
                return LaunchOutcome.Message("Nenhum emulador configurado para ${game.system.displayName}.")
            }
            is Resolution.Use -> resolution.emulator to resolution.fallbackFrom?.let { "${it.name} não está instalado. Usando ${resolution.emulator.name}." }
        }

        val plan = LaunchPlanner.plan(GameRef(shareable(activity, game.uri), game.realPath, system, game.fileName), emulator)
        val spec = when (plan) {
            is LaunchPlan.NeedsRealPath ->
                return LaunchOutcome.Message("O ${emulator.name} precisa que a pasta de ROMs esteja na memória interna ou no cartão SD.")
            is LaunchPlan.Ready -> plan.spec
        }

        // Analógico: o LPPS3 não muda as entradas de outro app; registra o que vale e, se precisar, ensina.
        if (analog != null) {
            val mode = analog.modeFor(game.uri, system)
            val plan = ExternalAnalog.plan(emulator.packageName, emulator.name, mode)
            if (plan.needsGuide && !skipAnalogGuide && !analog.guideDone(emulator.packageName)) {
                return LaunchOutcome.AnalogGuide(game.uri, emulator.name, emulator.packageName, plan.steps)
            }
            val how = when {
                !plan.needsGuide -> plan.how
                analog.guideDone(emulator.packageName) -> "${emulator.name}: mapeamento do analógico feito pelo usuário (passo a passo confirmado)."
                else -> "${emulator.name}: passo a passo mostrado, mas o jogo foi aberto sem confirmar o mapeamento do analógico."
            }
            runCatching {
                analogLog?.add(com.lucas.lpps3.core.input.analog.AnalogLogEntry(clock(), game.title, system, emulator.name, mode, how))
            }
        }

        if (!session.start(game.uri)) return LaunchOutcome.Ignored

        // Libera memória da launcher: o emulador precisa da RAM e da GPU.
        activity.imageLoader.memoryCache?.clear()

        spec.grantUris.forEach { uri ->
            runCatching { activity.grantUriPermission(spec.packageName, Uri.parse(uri), Intent.FLAG_GRANT_READ_URI_PERMISSION) }
        }
        return try {
            activity.startActivity(IntentFactory.build(spec))
            // Só depois que o emulador abriu: se falhar, o Não Perturbe não fica ligado.
            gameMode?.enter()
            LaunchOutcome.Started(listOfNotNull(loaded.warning, note).joinToString("\n").ifEmpty { null })
        } catch (e: ActivityNotFoundException) {
            session.finish()
            LaunchOutcome.Message("Não consegui abrir o ${emulator.name}. Confira o LPPS3/emulators.json.")
        } catch (e: SecurityException) {
            session.finish()
            LaunchOutcome.Message("O ${emulator.name} recusou abrir o jogo. Confira o LPPS3/emulators.json.")
        }
    }

    /** Chamado quando a launcher volta para a frente. */
    suspend fun onReturned() {
        gameMode?.exit()
        val (uri, played) = session.finish() ?: return
        library.recordPlay(uri, clock(), played)
    }

    /** Abre a página para instalar o emulador (Play Store ou site). */
    fun openInstallPage(activity: Activity, emulator: EmulatorDef) {
        val url = emulator.installUrl ?: "market://details?id=${emulator.packageName}"
        val intent = Intent(Intent.ACTION_VIEW, Uri.parse(url)).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        try {
            activity.startActivity(intent)
        } catch (e: ActivityNotFoundException) {
            activity.startActivity(
                Intent(Intent.ACTION_VIEW, Uri.parse("https://play.google.com/store/apps/details?id=${emulator.packageName}"))
                    .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK),
            )
        }
    }
}

/**
 * Jogo da pasta Download ou de pacote (file://): o Android não deixa entregar file:// a outro app,
 * então vira um link do LPPS3 (FileProvider) com permissão de leitura. Link do SAF continua igual.
 */
internal fun shareable(context: android.content.Context, uri: String): String {
    if (!com.lucas.lpps3.feature.library.files.FileRomTree.isFileUri(uri)) return uri
    return runCatching {
        androidx.core.content.FileProvider.getUriForFile(
            context,
            "${context.packageName}.games",
            com.lucas.lpps3.feature.library.files.FileRomTree.fileOf(uri),
        ).toString()
    }.getOrDefault(uri)
}
