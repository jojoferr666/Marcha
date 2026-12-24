import org.jetbrains.kotlin.gradle.dsl.JvmTarget

plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

android {
    namespace = "pt.marcha"
    compileSdk = 36

    defaultConfig {
        applicationId = "pt.marcha.app"
        minSdk = 26
        targetSdk = 36
        versionCode = 1 // sobe um número em cada versão que partilhares
        versionName = "1.0.0"
    }
    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
}

kotlin { compilerOptions { jvmTarget = JvmTarget.JVM_17 } }

// Só a biblioteca do Android e a do Kotlin: não há mais nada para descarregar nem para atualizar.
dependencies {
    testImplementation("junit:junit:4.13.2")
}
