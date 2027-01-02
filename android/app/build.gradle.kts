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
        versionCode = 15 // sobe um número em cada versão que partilhares
        versionName = "5.1.1"
    }
    // Assinar sem o Android Studio (no GitHub, por exemplo): a chave e as palavras-passe vêm do ambiente, nunca deste ficheiro
    val chave = System.getenv("MARCHA_CHAVE")
    if (chave != null) {
        signingConfigs.create("lancar") {
            storeFile = file(chave)
            storePassword = System.getenv("MARCHA_CHAVE_SENHA")
            keyAlias = System.getenv("MARCHA_CHAVE_NOME")
            keyPassword = System.getenv("MARCHA_CHAVE_NOME_SENHA")
        }
        buildTypes.getByName("release").signingConfig = signingConfigs.getByName("lancar")
    }

    // o editor, os exemplos e a documentação são os mesmos do site
    sourceSets["main"].assets.srcDirs("../../docs")
    // os vídeos com voz são grandes: a aplicação vê-os no site
    androidResources { ignoreAssetsPattern = "!.svn:!.git:!.ds_store:!*.scc:.*:!CVS:!thumbs.db:!picasa.ini:!*~:!essencial-*:!avancado-*" }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
}

kotlin { compilerOptions { jvmTarget = JvmTarget.JVM_17 } }

// Só a biblioteca do Android e a do Kotlin: não há mais nada para descarregar nem para atualizar.
