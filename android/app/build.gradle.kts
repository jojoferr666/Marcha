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
        versionCode = 2 // sobe um número em cada versão que partilhares
        versionName = "2.0.0"
    }
    // o editor, os exemplos e a documentação são os mesmos do site
    sourceSets["main"].assets.srcDirs("../../docs")

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
}

kotlin { compilerOptions { jvmTarget = JvmTarget.JVM_17 } }

// Só a biblioteca do Android e a do Kotlin: não há mais nada para descarregar nem para atualizar.
