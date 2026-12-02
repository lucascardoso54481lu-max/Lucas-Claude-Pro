pluginManagement {
    repositories {
        google()
        mavenCentral()
        gradlePluginPortal()
    }
}
dependencyResolutionManagement {
    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
    repositories {
        google()
        mavenCentral()
        // Motor libretro (LibretroDroid) é publicado no JitPack.
        maven("https://jitpack.io") {
            content { includeGroup("com.github.Swordfish90") }
        }
    }
}
rootProject.name = "LPPS3"
include(":app", ":core-ui", ":core-input", ":core-profile", ":feature-boot", ":feature-assistant", ":feature-library", ":feature-emulators", ":feature-settings")
