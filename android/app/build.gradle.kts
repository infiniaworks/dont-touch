import java.util.Properties

plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

val keystorePropsFile = rootProject.file("keystore.properties")
val keystoreProps = Properties().apply {
    if (keystorePropsFile.exists()) {
        keystorePropsFile.inputStream().use { load(it) }
    }
}

// Keep a single source of truth: sync web game files into app/src/main/assets/www
val webSourceDir = rootProject.file("..")
val webAssetsDest = layout.projectDirectory.dir("src/main/assets/www")

val syncWebAssets by tasks.registering(Sync::class) {
    from(webSourceDir) {
        include("play.html", "styles.css", "src/**", "assets/**")
        rename("play.html", "index.html")
    }
    into(webAssetsDest)
}

android {
    namespace = "com.donttouch.game"
    compileSdk = 36

    defaultConfig {
        // Change this to your own reverse-domain ID before uploading to Google Play!
        applicationId = "id.infiniaworks.donttouch"
        minSdk = 24
        targetSdk = 36
        versionCode = 44
        versionName = "2.8.4"

        // AdMob App ID is in AndroidManifest.xml (ca-app-pub-9045780182822407~5204943683).
        // Set live Ad Unit IDs (with "/" not "~") in android/gradle.properties or via -P flags:
        val releaseBannerId = project.findProperty("ADMOB_BANNER_ID") as String?
            ?: "ca-app-pub-3940256099942544/9214589741" // Google official test adaptive banner
        val releaseInterstitialId = project.findProperty("ADMOB_INTERSTITIAL_ID") as String?
            ?: "ca-app-pub-3940256099942544/1033173712" // Google official test interstitial
        val releaseRewardedId = project.findProperty("ADMOB_REWARDED_ID") as String?
            ?: "ca-app-pub-3940256099942544/5224354917" // Google official test rewarded

        buildConfigField("String", "ADMOB_BANNER_ID", "\"$releaseBannerId\"")
        buildConfigField("String", "ADMOB_INTERSTITIAL_ID", "\"$releaseInterstitialId\"")
        buildConfigField("String", "ADMOB_REWARDED_ID", "\"$releaseRewardedId\"")

        testInstrumentationRunner = "androidx.test.runner.AndroidJUnitRunner"
    }

    signingConfigs {
        if (keystorePropsFile.exists()) {
            create("release") {
                val storePath = keystoreProps.getProperty("storeFile") ?: ""
                storeFile = rootProject.file(storePath)
                storePassword = keystoreProps.getProperty("storePassword")
                keyAlias = keystoreProps.getProperty("keyAlias")
                keyPassword = keystoreProps.getProperty("keyPassword")
            }
        }
    }

    buildTypes {
        debug {
            applicationIdSuffix = ".debug"
            versionNameSuffix = "-debug"
            // Always use Google's official test Ad Unit IDs in debug builds
            buildConfigField("String", "ADMOB_BANNER_ID", "\"ca-app-pub-3940256099942544/9214589741\"")
            buildConfigField("String", "ADMOB_INTERSTITIAL_ID", "\"ca-app-pub-3940256099942544/1033173712\"")
            buildConfigField("String", "ADMOB_REWARDED_ID", "\"ca-app-pub-3940256099942544/5224354917\"")
        }
        release {
            isMinifyEnabled = true
            isShrinkResources = true
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
            ndk {
                debugSymbolLevel = "FULL"
            }
            if (keystorePropsFile.exists()) {
                signingConfig = signingConfigs.getByName("release")
            }
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    kotlinOptions {
        jvmTarget = "17"
    }

    buildFeatures {
        buildConfig = true
    }

    bundle {
        language {
            enableSplit = false
        }
        density {
            enableSplit = true
        }
        abi {
            enableSplit = true
        }
    }
}

tasks.named("preBuild") {
    dependsOn(syncWebAssets)
}

dependencies {
    implementation("androidx.core:core-ktx:1.17.0")
    implementation("androidx.appcompat:appcompat:1.7.1")
    implementation("androidx.activity:activity-ktx:1.11.0")
    implementation("androidx.webkit:webkit:1.14.0")
    implementation("com.google.android.gms:play-services-ads:23.6.0")
    implementation("com.android.billingclient:billing-ktx:8.0.0")
}
