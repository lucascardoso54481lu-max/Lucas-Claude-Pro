plugins {
    alias(libs.plugins.android.library)
    alias(libs.plugins.kotlin.android)
    alias(libs.plugins.kotlin.compose)
}

android {
    namespace = "com.lucas.lpps3.feature.boot"
    buildFeatures { compose = true }
}

dependencies {
    implementation(project(":core-ui"))
    implementation(libs.kotlinx.coroutines.android)

    testImplementation(libs.junit)
}
