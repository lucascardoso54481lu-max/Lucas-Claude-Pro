package com.lucas.lpps3.feature.assistant

/** Uma pergunta frequente: palavras-chave (começo de palavra, sem acento) → resposta pronta. */
data class FaqEntry(
    val id: String,
    val question: String,
    val keywords: List<String>,
    val answer: String,
    val actions: List<AssistantAction> = emptyList(),
)

/** Base de conhecimento local do LPPS3 (problemas comuns e soluções). */
object Faq {
    val entries: List<FaqEntry> = listOf(
        FaqEntry(
            "add-games", "Como coloco jogos no LPPS3?",
            listOf("como coloco jogo", "colocar jogo", "adicionar jogo", "importar jogo", "importar rom", "botar jogo", "passar jogo", "por jogo"),
            "Baixe a ROM no celular: se \"Jogos da pasta Download\" estiver ligado, ela aparece sozinha. Ou escolha uma pasta em Configurações → Pasta de ROMs; o LPPS3 lê todas as subpastas.",
            listOf(AssistantAction("Ler a pasta Download", ActionKind.AllowDownloads), AssistantAction("Escolher pasta", ActionKind.PickRomFolder)),
        ),
        FaqEntry(
            "formats", "Quais formatos de arquivo funcionam?",
            listOf("formato", "extensao", "tipo de arquivo", "arquivos aceitos"),
            "Cartuchos: .nes, .sfc/.smc, .gb/.gbc/.gba, .md/.gen, .sms, .gg, .n64/.z64, .nds, .3ds. Discos: .cue/.bin, .chd, .iso, .cso, .pbp, .gdi, .cdi, .m3u. Também .zip (um ou vários jogos dentro).",
        ),
        FaqEntry(
            "disc-folders", "Por que meu .iso ou .bin solto não aparece?",
            listOf("iso solto", "bin solto", "iso nao aparece", "bin nao aparece", "pbp", "pasta do console", "pasta com o nome"),
            "Vários consoles usam .iso, .bin e .pbp, então solto não dá para saber de qual é. Crie uma pasta com o nome do console (ex.: Download/PSP ou PS1) e coloque lá. .chd, .cue e .m3u soltos contam como PS1.",
            listOf(AssistantAction("Procurar jogos agora", ActionKind.Rescan)),
        ),
        FaqEntry(
            "covers", "Como ligo as capas dos jogos?",
            listOf("capa", "capas", "disco no lugar", "imagem dos jogos", "imagem do jogo"),
            "As capas vêm das imagens da pasta de capas (padrão: Download; troque em Configurações do Sistema → Pasta de capas) com o mesmo nome do jogo; aceita JPG, PNG, WEBP, GIF, BMP e HEIC, ex.: \"Super Mario World (USA).png\". Uma pasta com nome de console (Download/SNES) tem prioridade. Depois, use Configurações do Sistema → Procurar capas agora; sem imagem, o jogo fica com o disco.",
        ),
        FaqEntry(
            "boot", "Como pulo ou desligo a abertura?",
            listOf("abertura", "pular abertura", "pulo a abertura", "boot", "animacao inicial", "introducao"),
            "Qualquer botão ou toque pula a abertura. Em Configurações → Tela de abertura: Completa (~6 s), Curta (~2 s) ou Desligada; o volume fica em Volume da abertura.",
        ),
        FaqEntry(
            "music", "Como desligo a música de fundo?",
            listOf("musica", "som de fundo", "trilha"),
            "Configurações → Música de fundo → Desligar. Os sons de navegação ficam em Configurações → Sons.",
        ),
        FaqEntry(
            "color", "Como mudo a cor do fundo?",
            listOf("cor do fundo", "cor de fundo", "mudar cor", "trocar cor", "tema"),
            "Configurações → Cor do fundo. \"Automática\" muda a cor conforme a hora do dia.",
        ),
        FaqEntry(
            "fast-forward", "Como acelero o jogo?",
            listOf("acelerar", "acelero", "avanco rapido", "fast forward", "mais rapido", "velocidade do jogo"),
            "No jogo dentro do LPPS3, segure Select e aperte R1 para ligar/desligar o avanço rápido. A velocidade (2x a 4x) fica em Configurações → Velocidade do avanço rápido.",
        ),
        FaqEntry(
            "save-state", "Como salvo o jogo no meio?",
            listOf("salvar estado", "save state", "salvo o jogo", "salvar o jogo", "carregar estado", "menu do jogo", "pausar"),
            "No jogo dentro do LPPS3, aperte Select + Start: abre o menu com Continuar, Salvar estado, Carregar estado, Reiniciar e Sair. O salvamento normal do jogo (SRAM) é gravado sozinho ao sair.",
        ),
        FaqEntry(
            "bios", "Onde coloco a BIOS?",
            listOf("onde coloco a bios", "colocar a bios", "importar bios", "onde fica a bios", "bios"),
            "O LPPS3 não baixa BIOS. Use a sua: Configurações → Gerenciador de Emuladores → escolha o console → BIOS → Escolher arquivo. Ele mostra quais são obrigatórias.",
            listOf(AssistantAction("Abrir Gerenciador", ActionKind.OpenManager)),
        ),
        FaqEntry(
            "home", "Como deixo o LPPS3 como tela inicial?",
            listOf("tela inicial", "launcher padrao", "home", "sair do modo console", "modo console"),
            "Configurações → Tela inicial padrão abre a escolha do Android. Para voltar ao celular normal, use Sair → Sair do modo console.",
        ),
        FaqEntry(
            "update", "Como atualizo o LPPS3?",
            listOf("atualizar o lpps3", "atualizo", "atualizacao", "versao nova", "nova versao", "update"),
            "Configurações → Atualizar LPPS3 baixa a versão nova do GitHub e o Android pede para instalar por cima. Seus jogos e salvamentos ficam.",
            listOf(AssistantAction("Atualizar agora", ActionKind.SelfUpdate)),
        ),
        FaqEntry(
            "backup", "Como faço backup?",
            listOf("backup", "copia de seguranca", "restaurar", "trocar de celular"),
            "Configurações → Fazer backup salva favoritos, tempo jogado e configurações num arquivo. Em outro celular, use Restaurar backup.",
        ),
        FaqEntry(
            "deadzone", "O analógico está mexendo sozinho",
            listOf("analogico", "mexendo sozinho", "mexendo", "zona morta", "deadzone", "drift"),
            "Aumente a zona morta em Configurações → Zona morta do analógico (ex.: 25% ou 30%).",
        ),
        FaqEntry(
            "swap-buttons", "Os botões do controle estão trocados",
            listOf("botoes trocados", "botao trocado", "trocados", "trocado", "trocar botao", "remapear", "mapear", "confirmar e voltar"),
            "Use Configurações → Remapear botões e escolha o botão de cada ação. O perfil fica salvo para esse controle.",
            listOf(AssistantAction("Remapear botões", ActionKind.OpenRemap)),
        ),
        FaqEntry(
            "dnd", "Como evito notificações no jogo?",
            listOf("notificacao", "notificacoes", "nao perturbe", "modo jogo"),
            "Ligue Configurações → Modo jogo: Não Perturbe. Ao abrir um jogo, o LPPS3 liga o Não Perturbe e desliga ao voltar (o Android pede permissão uma vez).",
        ),
        FaqEntry(
            "miui-kills", "A MIUI fecha o LPPS3 sozinho",
            listOf("fecha sozinho", "fechando sozinho", "fecha o lpps3", "autostart", "inicio automatico", "economia de bateria", "otimizacao de bateria"),
            "A MIUI fecha apps para economizar bateria. Abra Configurações → Assistente da MIUI e libere bateria sem restrições, início automático e janelas em segundo plano.",
            listOf(AssistantAction("Assistente da MIUI", ActionKind.OpenMiuiAssistant)),
        ),
        FaqEntry(
            "7z", "Meu jogo .7z não abre",
            listOf("7z", "rar", "compactado"),
            "O motor embutido abre .zip, não .7z nem .rar. Extraia o arquivo (ou recompacte em .zip) e procure os jogos de novo.",
            listOf(AssistantAction("Procurar jogos agora", ActionKind.Rescan)),
        ),
        FaqEntry(
            "ds-screens", "Como ficam as duas telas do DS?",
            listOf("duas telas", "tela do ds", "telas do ds", "ds na horizontal", "horizontal"),
            "Nos núcleos de DS do LPPS3 as duas telas ficam lado a lado, na horizontal, para usar a tela inteira do celular.",
        ),
        FaqEntry(
            "weather-missing", "Por que o clima não aparece?",
            listOf("clima nao aparece", "nao aparece o clima", "sumiu o clima", "clima sumiu", "clima na barra"),
            "O clima precisa de internet e da localização aproximada ou de uma cidade digitada. Ajuste em Configurações → Clima na barra.",
            listOf(AssistantAction("Usar localização", ActionKind.UseLocation), AssistantAction("Digitar cidade", ActionKind.TypeCity)),
        ),
    )
}
