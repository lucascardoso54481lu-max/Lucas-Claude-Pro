plugins {
    alias(libs.plugins.android.library)
    alias(libs.plugins.kotlin.android)
}

android {
    namespace = "com.lucas.lpps3.feature.library"
}

dependencies {
    testImplementation(libs.junit)
}
