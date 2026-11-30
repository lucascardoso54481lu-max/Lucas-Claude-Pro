# LPPS3

Launcher em modo console para o Xiaomi Mi 9T Pro (Android 11 / MIUI 12), feita para jogar só com controle.

Design completo: [`docs/superpowers/specs/2026-11-30-lpps3-design.md`](../docs/superpowers/specs/2026-11-30-lpps3-design.md)

## O que já funciona (etapas 1 e 2)

- App em tela cheia, que pode ser aberto como app comum ou escolhido como tela inicial.
- Detecção de controles Bluetooth e USB em tempo real, com aviso na tela ao conectar e desconectar.
- Leitura de botões, D-pad, analógico (com zona morta) e gatilhos.
- Repetição ao segurar uma direção, sem movimento duplo.
- **Tela de teste do controle:** mostra o código de cada botão e o valor de cada eixo.
- **Remapeamento:** aperte **Start** na tela de teste. O perfil fica salvo para aquele controle.

A interface no estilo de barra em cruz, a biblioteca de jogos e os emuladores chegam nas próximas etapas.

## Baixar o APK

1. Abra a aba **Actions** do repositório no GitHub.
2. Abra a execução mais recente de **Build LPPS3** na branch `lpps3`.
3. Baixe o artefato **LPPS3-debug** (um `.zip` com o `.apk` dentro).

Todos os APKs usam a mesma chave, então cada versão nova instala por cima da anterior sem apagar nada.

## Instalar no Mi 9T Pro

1. Copie o `.apk` para o celular e abra.
2. Permita instalar de fontes desconhecidas quando a MIUI pedir.
3. Abra o **LPPS3**.

## Testar o controle (BSP-D3)

1. Conecte o controle por Bluetooth. Deve aparecer "Controle conectado: Wireless Controller".
2. Na tela de teste, aperte **cada botão**, um de cada vez, e anote o que aparece em "Último botão" (nome e número).
3. Mexa os dois analógicos e aperte L2 e R2. Veja quais barras se mexem.
4. Desconecte o controle. Deve aparecer "Controle desconectado".
5. Confira se o volume do celular continua funcionando.

Com essas anotações, o mapa padrão do BSP-D3 é ajustado na próxima atualização.

## Compilar

```bash
cd lpps3
./gradlew assembleDebug testDebugUnitTest
```

Precisa do JDK 17 e do Android SDK (plataforma 35). O APK sai em `app/build/outputs/apk/debug/app-debug.apk`.
