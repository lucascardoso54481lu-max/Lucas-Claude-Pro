plugins {
    alias(libs.plugins.android.application)
    alias(libs.plugins.kotlin.android)
    alias(libs.plugins.kotlin.compose)
    alias(libs.plugins.ksp)
    alias(libs.plugins.hilt)
}

android {
    namespace = "com.lucas.lpps3"

    defaultConfig {
        applicationId = "com.lucas.lpps3"
        versionCode = 30
        versionName = "1.0.2"
        // Só ARM 64 (o Mi 9T Pro e os núcleos dos emuladores): o APK não leva bibliotecas de outros processadores.
        ndk { abiFilters += "arm64-v8a" }
    }

    // Chave fixa do projeto: cada APK novo instala por cima do anterior sem apagar dados.
    signingConfigs {
        create("lpps3") {
            storeFile = rootProject.file("keystore/lpps3-debug.jks")
            storePassword = "lpps3debug"
            keyAlias = "lpps3"
            keyPassword = "lpps3debug"
        }
    }

    buildTypes {
        debug {
            signingConfig = signingConfigs.getByName("lpps3")
        }
        release {
            isMinifyEnabled = true
            isShrinkResources = true
            signingConfig = signingConfigs.getByName("lpps3")
            proguardFiles(getDefaultProguardFile("proguard-android-optimize.txt"), "proguard-rules.pro")
        }
    }

    buildFeatures { compose = true }
}

dependencies {
    implementation(project(":core-ui"))
    implementation(project(":feature-boot"))
    implementation(project(":feature-assistant"))
    implementation(project(":core-input"))
    implementation(project(":feature-library"))
    implementation(project(":feature-emulators"))
    implementation(project(":feature-settings"))

    implementation(libs.androidx.core.ktx)
    implementation(libs.androidx.activity.compose)
    implementation(libs.androidx.lifecycle.runtime.compose)
    implementation(libs.androidx.lifecycle.viewmodel.compose)
    implementation(libs.kotlinx.coroutines.android)
    implementation(libs.hilt.android)
    implementation(libs.hilt.navigation.compose)
    implementation(libs.coil.compose)
    implementation(libs.androidx.profileinstaller)
    implementation(libs.libretrodroid)
    implementation(libs.work.runtime.ktx)
    implementation(libs.hilt.work)
    ksp(libs.hilt.compiler)

    testImplementation(libs.junit)
    testImplementation(libs.kotlinx.coroutines.test)
}
