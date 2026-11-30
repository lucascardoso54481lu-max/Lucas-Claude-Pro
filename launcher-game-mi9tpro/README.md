# Launcher Game MI 9 TPRO

Launcher de jogos para Android, pensado para o **Xiaomi Mi 9T Pro**.

> **Status:** só a estrutura está pronta. O launcher ainda não foi criado.

## O que já está preparado

- Projeto Android em Kotlin (Gradle 8.14.3, Android Gradle Plugin 8.9.1, Kotlin 2.1.20).
- `minSdk 28` (Android 9, versão de lançamento do Mi 9T Pro) e `targetSdk 35`.
- Pacote `com.lucas.launchergame`.
- Gradle Wrapper (`./gradlew`), para compilar sem instalar o Gradle.
- GitHub Actions (`.github/workflows/build-launcher-game.yml`): compila o APK a cada push na `main` e disponibiliza para download na aba **Actions**.

## Estrutura

```
launcher-game-mi9tpro/
├── build.gradle.kts         # plugins do projeto
├── settings.gradle.kts      # repositórios e módulos
├── gradle.properties
├── gradlew / gradle/        # Gradle Wrapper
└── app/
    ├── build.gradle.kts     # configuração do app (SDK, versão, dependências)
    └── src/main/
        └── AndroidManifest.xml
```

## Próximos passos

A definir quando formos criar o launcher.
