import JSZip from 'jszip';
import { getStudioVersionSpec } from '../data/androidStudioVersions';
import { AndroidProjectConfig, AndroidStudioVersionSpec, GeneratedProjectFile } from '../types/clinic';

function sanitizePackageName(pkg: string): string {
  const cleaned = pkg
    .toLowerCase()
    .replace(/[^a-z0-9.]/g, '')
    .replace(/\.+/g, '.')
    .replace(/^\.|\.$/g, '');
  return cleaned.includes('.') ? cleaned : 'com.klinik.sehat';
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function buildGradleWrapperProperties(spec: AndroidStudioVersionSpec): string {
  return `#Tue Dec 16 10:00:00 WIB 2026
distributionBase=GRADLE_USER_HOME
distributionPath=wrapper/dists
distributionUrl=https\\://services.gradle.org/distributions/gradle-${spec.gradleVersion}-bin.zip
networkTimeout=10000
validateDistributionUrl=true
zipStoreBase=GRADLE_USER_HOME
zipStorePath=wrapper/dists
`;
}

function buildSettingsGradle(appName: string): string {
  const rootName = appName.replace(/[^a-zA-Z0-9]/g, '') || 'KlinikSehat';
  return `pluginManagement {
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
    }
}

rootProject.name = "${rootName}"
include(":app")
`;
}

function buildGradleProperties(): string {
  return `# Optimal untuk laptop / PC laboratorium (RAM 8 GB)
org.gradle.jvmargs=-Xmx2048m -Dfile.encoding=UTF-8
android.useAndroidX=true
kotlin.code.style=official
android.nonTransitiveRClass=true
`;
}

function buildLibsVersionsToml(
  spec: AndroidStudioVersionSpec,
  framework: 'compose' | 'xml'
): string {
  const credVer =
    spec.id === 'meerkat' ? '1.5.0' : spec.id === 'koala' || spec.id === 'ladybug' ? '1.3.0' : '1.2.2';
  const googleIdVer = spec.id === 'koala' || spec.id === 'ladybug' || spec.id === 'meerkat' ? '1.1.1' : '1.1.0';

  const lines = [
    `[versions]`,
    `agp = "${spec.agpVersion}"`,
    `kotlin = "${spec.kotlinVersion}"`,
    `coreKtx = "1.13.1"`,
    `appcompat = "1.7.0"`,
    `material = "1.12.0"`,
    `lifecycleRuntimeKtx = "2.8.4"`,
    `credentials = "${credVer}"`,
    `googleid = "${googleIdVer}"`,
  ];

  if (framework === 'compose') {
    lines.push(`activityCompose = "1.9.1"`, `composeBom = "${spec.composeBom}"`);
  } else {
    lines.push(`activityKtx = "1.9.1"`, `constraintlayout = "2.1.4"`, `recyclerview = "1.3.2"`);
  }

  lines.push(
    ``,
    `[libraries]`,
    `androidx-core-ktx = { group = "androidx.core", name = "core-ktx", version.ref = "coreKtx" }`,
    `androidx-appcompat = { group = "androidx.appcompat", name = "appcompat", version.ref = "appcompat" }`,
    `material = { group = "com.google.android.material", name = "material", version.ref = "material" }`,
    `androidx-lifecycle-runtime-ktx = { group = "androidx.lifecycle", name = "lifecycle-runtime-ktx", version.ref = "lifecycleRuntimeKtx" }`,
    `androidx-credentials = { group = "androidx.credentials", name = "credentials", version.ref = "credentials" }`,
    `androidx-credentials-play-services = { group = "androidx.credentials", name = "credentials-play-services-auth", version.ref = "credentials" }`,
    `googleid = { group = "com.google.android.libraries.identity.googleid", name = "googleid", version.ref = "googleid" }`
  );

  if (framework === 'compose') {
    lines.push(
      `androidx-activity-compose = { group = "androidx.activity", name = "activity-compose", version.ref = "activityCompose" }`,
      `androidx-compose-bom = { group = "androidx.compose", name = "compose-bom", version.ref = "composeBom" }`,
      `androidx-ui = { group = "androidx.compose.ui", name = "ui" }`,
      `androidx-ui-graphics = { group = "androidx.compose.ui", name = "ui-graphics" }`,
      `androidx-ui-tooling-preview = { group = "androidx.compose.ui", name = "ui-tooling-preview" }`,
      `androidx-material3 = { group = "androidx.compose.material3", name = "material3" }`,
      `androidx-material-icons-extended = { group = "androidx.compose.material", name = "material-icons-extended" }`
    );
  } else {
    lines.push(
      `androidx-activity-ktx = { group = "androidx.activity", name = "activity-ktx", version.ref = "activityKtx" }`,
      `androidx-constraintlayout = { group = "androidx.constraintlayout", name = "constraintlayout", version.ref = "constraintlayout" }`,
      `androidx-recyclerview = { group = "androidx.recyclerview", name = "recyclerview", version.ref = "recyclerview" }`
    );
  }

  lines.push(
    ``,
    `[plugins]`,
    `android-application = { id = "com.android.application", version.ref = "agp" }`,
    `kotlin-android = { id = "org.jetbrains.kotlin.android", version.ref = "kotlin" }`
  );

  if (framework === 'compose' && spec.usesComposePlugin) {
    lines.push(`kotlin-compose = { id = "org.jetbrains.kotlin.plugin.compose", version.ref = "kotlin" }`);
  }

  return lines.join('\n') + '\n';
}

function buildRootBuildGradle(
  spec: AndroidStudioVersionSpec,
  framework: 'compose' | 'xml'
): string {
  if (spec.usesVersionCatalog) {
    const composePluginLine =
      framework === 'compose' && spec.usesComposePlugin
        ? `\n    alias(libs.plugins.kotlin.compose) apply false`
        : '';
    return `// Top-level build file — Android Studio ${spec.codename} (${spec.versionNumber})
plugins {
    alias(libs.plugins.android.application) apply false
    alias(libs.plugins.kotlin.android) apply false${composePluginLine}
}
`;
  }

  return `// Top-level build file — Android Studio ${spec.codename} (${spec.versionNumber})
plugins {
    id("com.android.application") version "${spec.agpVersion}" apply false
    id("org.jetbrains.kotlin.android") version "${spec.kotlinVersion}" apply false
}
`;
}

function buildAppBuildGradle(
  spec: AndroidStudioVersionSpec,
  framework: 'compose' | 'xml',
  packageName: string
): string {
  const pluginsBlock = spec.usesVersionCatalog
    ? `plugins {
    alias(libs.plugins.android.application)
    alias(libs.plugins.kotlin.android)${
      framework === 'compose' && spec.usesComposePlugin ? '\n    alias(libs.plugins.kotlin.compose)' : ''
    }
}`
    : `plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}`;

  const jvmTarget = spec.jdkVersion === '21' ? '21' : '17';
  const javaVersionEnum = spec.jdkVersion === '21' ? 'JavaVersion.VERSION_21' : 'JavaVersion.VERSION_17';

  const buildFeatures =
    framework === 'compose'
      ? `    buildFeatures {
        compose = true
    }`
      : `    buildFeatures {
        viewBinding = true
    }`;

  const composeOptions =
    framework === 'compose' && !spec.usesComposePlugin
      ? `\n    composeOptions {\n        kotlinCompilerExtensionVersion = "${spec.composeCompilerExt}"\n    }`
      : '';

  let depsBlock = '';
  if (spec.usesVersionCatalog) {
    depsBlock =
      framework === 'compose'
        ? `dependencies {
    implementation(libs.androidx.core.ktx)
    implementation(libs.androidx.lifecycle.runtime.ktx)
    implementation(libs.androidx.activity.compose)
    implementation(platform(libs.androidx.compose.bom))
    implementation(libs.androidx.ui)
    implementation(libs.androidx.ui.graphics)
    implementation(libs.androidx.ui.tooling.preview)
    implementation(libs.androidx.material3)
    implementation(libs.androidx.material.icons.extended)

    // Google Sign-In SSO via Credential Manager (${spec.codename})
    implementation(libs.androidx.credentials)
    implementation(libs.androidx.credentials.play.services)
    implementation(libs.googleid)
}`
        : `dependencies {
    implementation(libs.androidx.core.ktx)
    implementation(libs.androidx.appcompat)
    implementation(libs.material)
    implementation(libs.androidx.activity.ktx)
    implementation(libs.androidx.constraintlayout)
    implementation(libs.androidx.recyclerview)
    implementation(libs.androidx.lifecycle.runtime.ktx)

    // Google Sign-In SSO via Credential Manager (${spec.codename})
    implementation(libs.androidx.credentials)
    implementation(libs.androidx.credentials.play.services)
    implementation(libs.googleid)
}`;
  } else {
    const playAuthVer = spec.id === 'hedgehog' ? '21.0.0' : '20.7.0';
    depsBlock =
      framework === 'compose'
        ? `dependencies {
    implementation("androidx.core:core-ktx:1.12.0")
    implementation("androidx.lifecycle:lifecycle-runtime-ktx:2.7.0")
    implementation("androidx.activity:activity-compose:1.8.2")
    implementation(platform("androidx.compose:compose-bom:${spec.composeBom}"))
    implementation("androidx.compose.ui:ui")
    implementation("androidx.compose.ui:ui-graphics")
    implementation("androidx.compose.ui:ui-tooling-preview")
    implementation("androidx.compose.material3:material3")
    implementation("androidx.compose.material:material-icons-extended")

    // Google Sign-In SSO (${spec.codename} compatible)
    implementation("com.google.android.gms:play-services-auth:${playAuthVer}")
}`
        : `dependencies {
    implementation("androidx.core:core-ktx:1.12.0")
    implementation("androidx.appcompat:appcompat:1.6.1")
    implementation("com.google.android.material:material:1.11.0")
    implementation("androidx.activity:activity-ktx:1.8.2")
    implementation("androidx.constraintlayout:constraintlayout:2.1.4")
    implementation("androidx.recyclerview:recyclerview:1.3.2")

    // Google Sign-In SSO (${spec.codename} compatible)
    implementation("com.google.android.gms:play-services-auth:${playAuthVer}")
}`;
  }

  return `${pluginsBlock}

android {
    namespace = "${packageName}"
    compileSdk = ${spec.compileSdk}

    defaultConfig {
        applicationId = "${packageName}"
        minSdk = ${spec.minSdk}
        targetSdk = ${spec.targetSdk}
        versionCode = 1
        versionName = "1.0.0"
    }

    buildTypes {
        release {
            isMinifyEnabled = false
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
        }
    }

    compileOptions {
        sourceCompatibility = ${javaVersionEnum}
        targetCompatibility = ${javaVersionEnum}
    }
    kotlinOptions {
        jvmTarget = "${jvmTarget}"
    }
${buildFeatures}${composeOptions}
}

${depsBlock}
`;
}

function buildManifest(framework: 'compose' | 'xml'): string {
  const activities =
    framework === 'compose'
      ? `        <activity
            android:name=".MainActivity"
            android:exported="true"
            android:theme="@style/Theme.KlinikSehat">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>`
      : `        <activity
            android:name=".LoginActivity"
            android:exported="true"
            android:theme="@style/Theme.KlinikSehat">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>
        <activity
            android:name=".MainActivity"
            android:exported="false"
            android:theme="@style/Theme.KlinikSehat" />`;

  return `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android">

    <uses-permission android:name="android.permission.INTERNET" />

    <application
        android:allowBackup="true"
        android:label="@string/app_name"
        android:supportsRtl="true"
        android:theme="@style/Theme.KlinikSehat">
${activities}
    </application>

</manifest>
`;
}

function buildStringsXml(appName: string, webClientId: string): string {
  const clientId = webClientId.trim() || 'YOUR_WEB_CLIENT_ID.apps.googleusercontent.com';
  return `<resources>
    <string name="app_name">${escapeXml(appName)}</string>
    <string name="google_web_client_id">${escapeXml(clientId)}</string>
    <string name="clinic_tagline">Layanan Pendaftaran &amp; Rekam Medis Digital</string>
</resources>
`;
}

function buildThemesXml(framework: 'compose' | 'xml'): string {
  const parentTheme =
    framework === 'compose'
      ? 'android:Theme.Material.Light.NoActionBar'
      : 'Theme.Material3.Light.NoActionBar';
  return `<resources>
    <style name="Theme.KlinikSehat" parent="${parentTheme}">
        <item name="android:statusBarColor">#0F766E</item>
    </style>
</resources>
`;
}

function buildClinicModelsKt(packageName: string): string {
  return `package ${packageName}.model

enum class QueueStatus(val label: String) {
    MENUNGGU("Menunggu"),
    DIPERIKSA("Diperiksa"),
    FARMASI("Farmasi"),
    SELESAI("Selesai")
}

data class GoogleUserProfile(
    val uid: String,
    val displayName: String,
    val email: String,
    val medicalRecordNumber: String,
    val isSsoVerified: Boolean = true
)

data class ClinicDoctor(
    val id: String,
    val name: String,
    val poli: String,
    val specialty: String,
    val schedule: String,
    val room: String,
    val slots: List<String>
)

data class ClinicAppointment(
    val id: String,
    val queueCode: String,
    val patientName: String,
    val patientEmail: String,
    val poli: String,
    val doctorName: String,
    val timeSlot: String,
    val complaint: String,
    val paymentMethod: String,
    val status: QueueStatus
)

data class MedicalRecordItem(
    val id: String,
    val visitDate: String,
    val poli: String,
    val doctorName: String,
    val diagnosis: String,
    val vitalSigns: String,
    val prescription: String
)
`;
}

function buildClinicRepositoryKt(packageName: string): string {
  return `package ${packageName}.data

import ${packageName}.model.ClinicAppointment
import ${packageName}.model.ClinicDoctor
import ${packageName}.model.MedicalRecordItem
import ${packageName}.model.QueueStatus

object ClinicRepository {
    val doctors = listOf(
        ClinicDoctor(
            id = "doc-1",
            name = "dr. Rina Wijaya",
            poli = "Poli Umum",
            specialty = "Dokter Umum",
            schedule = "Senin - Sabtu · 08:00 - 14:00",
            room = "Ruang Periksa 01",
            slots = listOf("08:30", "09:15", "10:00", "11:00", "13:00")
        ),
        ClinicDoctor(
            id = "doc-2",
            name = "drg. Reza Ardiansyah",
            poli = "Poli Gigi",
            specialty = "Dokter Gigi Umum",
            schedule = "Senin - Jumat · 09:00 - 17:00",
            room = "Ruang Dental 02",
            slots = listOf("09:30", "10:30", "13:30", "14:30")
        ),
        ClinicDoctor(
            id = "doc-3",
            name = "dr. Sari Kusuma, Sp.A",
            poli = "Poli Anak",
            specialty = "Spesialis Anak",
            schedule = "Selasa - Sabtu · 08:30 - 15:00",
            room = "Ruang Pediatri 03",
            slots = listOf("09:00", "10:15", "11:30", "14:15")
        ),
        ClinicDoctor(
            id = "doc-4",
            name = "dr. Hendra Pratama, Sp.OG",
            poli = "Poli KIA",
            specialty = "Kesehatan Ibu & Anak",
            schedule = "Senin - Kamis · 08:00 - 14:30",
            room = "Ruang KIA 04",
            slots = listOf("08:30", "09:45", "11:00")
        )
    )

    val sampleRecords = listOf(
        MedicalRecordItem(
            id = "rec-1",
            visitDate = "04 Des 2026",
            poli = "Poli Umum",
            doctorName = "dr. Rina Wijaya",
            diagnosis = "ISPA Ringan (J06.9)",
            vitalSigns = "TD 118/76 mmHg · Suhu 37.4°C · Nadi 82 bpm",
            prescription = "Paracetamol 500mg (3x1), Acetylcysteine 200mg (3x1), Vitamin C 500mg (1x1)"
        ),
        MedicalRecordItem(
            id = "rec-2",
            visitDate = "19 Okt 2026",
            poli = "Poli Gigi",
            doctorName = "drg. Reza Ardiansyah",
            diagnosis = "Karies Dentis & Scaling Periodontal (K02.1)",
            vitalSigns = "TD 120/78 mmHg · Suhu 36.6°C",
            prescription = "Chlorhexidine 0.12% Obat Kumur (2x10ml setelah sikat gigi)"
        )
    )

    fun createInitialAppointments(email: String, name: String): List<ClinicAppointment> = listOf(
        ClinicAppointment(
            id = "apt-1",
            queueCode = "A-002",
            patientName = name,
            patientEmail = email,
            poli = "Poli Umum",
            doctorName = "dr. Rina Wijaya",
            timeSlot = "10:00",
            complaint = "Pemeriksaan tekanan darah berkala",
            paymentMethod = "Umum",
            status = QueueStatus.MENUNGGU
        )
    )
}
`;
}

function buildGoogleSsoManagerKt(
  spec: AndroidStudioVersionSpec,
  packageName: string
): string {
  if (spec.authMode === 'credential-manager') {
    return `package ${packageName}.auth

import android.content.Context
import androidx.credentials.ClearCredentialStateRequest
import androidx.credentials.CredentialManager
import androidx.credentials.CustomCredential
import androidx.credentials.GetCredentialRequest
import androidx.credentials.exceptions.GetCredentialException
import com.google.android.libraries.identity.googleid.GetGoogleIdOption
import com.google.android.libraries.identity.googleid.GoogleIdTokenCredential
import ${packageName}.R
import ${packageName}.model.GoogleUserProfile
import kotlin.math.abs

/**
 * Google Sign-In SSO menggunakan Credential Manager API
 * Kompatibel dengan Android Studio ${spec.codename} (${spec.versionNumber})
 */
class GoogleSsoManager(private val context: Context) {

    private val credentialManager = CredentialManager.create(context)

    suspend fun signInWithGoogle(): Result<GoogleUserProfile> {
        return try {
            val webClientId = context.getString(R.string.google_web_client_id)
            val googleIdOption = GetGoogleIdOption.Builder()
                .setFilterByAuthorizedAccounts(false)
                .setServerClientId(webClientId)
                .setAutoSelectEnabled(false)
                .build()

            val request = GetCredentialRequest.Builder()
                .addCredentialOption(googleIdOption)
                .build()

            val result = credentialManager.getCredential(
                request = request,
                context = context
            )

            val credential = result.credential
            if (credential is CustomCredential &&
                credential.type == GoogleIdTokenCredential.TYPE_GOOGLE_ID_TOKEN_CREDENTIAL
            ) {
                val googleCredential = GoogleIdTokenCredential.createFrom(credential.data)
                val email = googleCredential.id
                val rmNumber = "RM-2026-" + (abs(email.hashCode()) % 9000 + 1000)

                Result.success(
                    GoogleUserProfile(
                        uid = googleCredential.idToken.take(16),
                        displayName = googleCredential.displayName ?: email.substringBefore("@"),
                        email = email,
                        medicalRecordNumber = rmNumber,
                        isSsoVerified = true
                    )
                )
            } else {
                Result.failure(IllegalStateException("Tipe kredensial Google tidak valid."))
            }
        } catch (e: GetCredentialException) {
            Result.failure(e)
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    suspend fun signOut() {
        runCatching {
            credentialManager.clearCredentialState(ClearCredentialStateRequest())
        }
    }
}
`;
  }

  return `package ${packageName}.auth

import android.content.Context
import android.content.Intent
import com.google.android.gms.auth.api.signin.GoogleSignIn
import com.google.android.gms.auth.api.signin.GoogleSignInAccount
import com.google.android.gms.auth.api.signin.GoogleSignInClient
import com.google.android.gms.auth.api.signin.GoogleSignInOptions
import com.google.android.gms.common.api.ApiException
import ${packageName}.R
import ${packageName}.model.GoogleUserProfile
import kotlin.math.abs

/**
 * Google Sign-In SSO menggunakan GoogleSignInClient (Play Services Auth)
 * Kompatibel dengan Android Studio ${spec.codename} (${spec.versionNumber})
 */
class GoogleSsoManager(private val context: Context) {

    private val client: GoogleSignInClient by lazy {
        val gso = GoogleSignInOptions.Builder(GoogleSignInOptions.DEFAULT_SIGN_IN)
            .requestIdToken(context.getString(R.string.google_web_client_id))
            .requestEmail()
            .build()
        GoogleSignIn.getClient(context, gso)
    }

    fun getSignInIntent(): Intent = client.signInIntent

    fun getLastSignedInProfile(): GoogleUserProfile? {
        val account = GoogleSignIn.getLastSignedInAccount(context) ?: return null
        return mapAccountToProfile(account)
    }

    fun parseSignInResult(data: Intent?): Result<GoogleUserProfile> {
        return try {
            val task = GoogleSignIn.getSignedInAccountFromIntent(data)
            val account = task.getResult(ApiException::class.java)
            Result.success(mapAccountToProfile(account))
        } catch (e: ApiException) {
            Result.failure(e)
        }
    }

    fun signOut(onComplete: () -> Unit) {
        client.signOut().addOnCompleteListener { onComplete() }
    }

    private fun mapAccountToProfile(account: GoogleSignInAccount): GoogleUserProfile {
        val email = account.email ?: "pasien@klinik.id"
        val rmNumber = "RM-2026-" + (abs(email.hashCode()) % 9000 + 1000)
        return GoogleUserProfile(
            uid = account.id ?: "google-user",
            displayName = account.displayName ?: email.substringBefore("@"),
            email = email,
            medicalRecordNumber = rmNumber,
            isSsoVerified = true
        )
    }
}
`;
}

function buildComposeMainActivityKt(
  spec: AndroidStudioVersionSpec,
  packageName: string,
  appName: string
): string {
  const ssoTriggerBlock =
    spec.authMode === 'credential-manager'
      ? `    val coroutineScope = rememberCoroutineScope()
    val ssoManager = remember { GoogleSsoManager(context) }

    fun handleGoogleSignIn() {
        isSigningIn = true
        authError = null
        coroutineScope.launch {
            val result = ssoManager.signInWithGoogle()
            isSigningIn = false
            result.onSuccess { profile ->
                currentUser = profile
                appointments = ClinicRepository.createInitialAppointments(profile.email, profile.displayName)
            }.onFailure { err ->
                authError = err.localizedMessage ?: "Gagal masuk dengan Google SSO."
            }
        }
    }`
      : `    val ssoManager = remember { GoogleSsoManager(context) }
    val signInLauncher = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.StartActivityForResult()
    ) { activityResult ->
        isSigningIn = false
        ssoManager.parseSignInResult(activityResult.data)
            .onSuccess { profile ->
                currentUser = profile
                appointments = ClinicRepository.createInitialAppointments(profile.email, profile.displayName)
            }
            .onFailure { err ->
                authError = "Kode Error Google Sign-In: \${err.localizedMessage}"
            }
    }

    fun handleGoogleSignIn() {
        isSigningIn = true
        authError = null
        signInLauncher.launch(ssoManager.getSignInIntent())
    }`;

  const extraImports =
    spec.authMode === 'credential-manager'
      ? `import kotlinx.coroutines.launch`
      : `import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts`;

  const signOutCall =
    spec.authMode === 'credential-manager'
      ? `coroutineScope.launch { ssoManager.signOut(); currentUser = null }`
      : `ssoManager.signOut { currentUser = null }`;

  return `package ${packageName}

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
${extraImports}
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import ${packageName}.auth.GoogleSsoManager
import ${packageName}.data.ClinicRepository
import ${packageName}.model.*

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContent {
            val clinicColors = lightColorScheme(
                primary = Color(0xFF0F766E),
                onPrimary = Color.White,
                primaryContainer = Color(0xFFCCFBF1),
                background = Color(0xFFF8FAFC),
                surface = Color.White
            )
            MaterialTheme(colorScheme = clinicColors) {
                KlinikSehatApp(appTitle = "${appName}")
            }
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun KlinikSehatApp(appTitle: String) {
    val context = LocalContext.current
    var currentUser by remember { mutableStateOf<GoogleUserProfile?>(null) }
    var isSigningIn by remember { mutableStateOf(false) }
    var authError by remember { mutableStateOf<String?>(null) }
    var selectedTab by remember { mutableIntStateOf(0) }
    var appointments by remember { mutableStateOf<List<ClinicAppointment>>(emptyList()) }
    var selectedDoctorForBooking by remember { mutableStateOf<ClinicDoctor?>(null) }

${ssoTriggerBlock}

    if (currentUser == null) {
        SsoLoginScreen(
            appTitle = appTitle,
            isLoading = isSigningIn,
            errorMessage = authError,
            onGoogleSignIn = ::handleGoogleSignIn,
            onDemoModeSignIn = {
                val demoProfile = GoogleUserProfile(
                    uid = "demo-lab-01",
                    displayName = "Mahasiswa Uji Lab",
                    email = "pasien.lab@gmail.com",
                    medicalRecordNumber = "RM-2026-0148"
                )
                currentUser = demoProfile
                appointments = ClinicRepository.createInitialAppointments(demoProfile.email, demoProfile.displayName)
            }
        )
        return
    }

    val user = currentUser!!

    Scaffold(
        topBar = {
            TopAppBar(
                title = {
                    Column {
                        Text(appTitle, fontWeight = FontWeight.Bold)
                        Text(
                            "No. RM: \${user.medicalRecordNumber}",
                            style = MaterialTheme.typography.labelSmall,
                            color = Color(0xFF64748B)
                        )
                    }
                },
                colors = TopAppBarDefaults.topAppBarColors(containerColor = Color.White)
            )
        },
        bottomBar = {
            NavigationBar(containerColor = Color.White) {
                NavigationBarItem(
                    selected = selectedTab == 0,
                    onClick = { selectedTab = 0 },
                    icon = { Icon(Icons.Outlined.Home, contentDescription = "Beranda") },
                    label = { Text("Beranda") }
                )
                NavigationBarItem(
                    selected = selectedTab == 1,
                    onClick = { selectedTab = 1 },
                    icon = { Icon(Icons.Outlined.EventNote, contentDescription = "Antrean") },
                    label = { Text("Antrean") }
                )
                NavigationBarItem(
                    selected = selectedTab == 2,
                    onClick = { selectedTab = 2 },
                    icon = { Icon(Icons.Outlined.MedicalServices, contentDescription = "Rekam Medis") },
                    label = { Text("Rekam") }
                )
                NavigationBarItem(
                    selected = selectedTab == 3,
                    onClick = { selectedTab = 3 },
                    icon = { Icon(Icons.Outlined.Person, contentDescription = "Profil") },
                    label = { Text("Profil") }
                )
            }
        }
    ) { padding ->
        Box(
            modifier = Modifier
                .fillMaxSize()
                .background(Color(0xFFF8FAFC))
                .padding(padding)
        ) {
            when (selectedTab) {
                0 -> HomePoliTab(
                    user = user,
                    onBookDoctor = { doc -> selectedDoctorForBooking = doc }
                )
                1 -> QueueListTab(appointments = appointments)
                2 -> MedicalRecordsTab(records = ClinicRepository.sampleRecords)
                3 -> ProfileSsoTab(
                    user = user,
                    onSignOut = { ${signOutCall} }
                )
            }
        }
    }

    selectedDoctorForBooking?.let { doctor ->
        BookingDialog(
            doctor = doctor,
            onDismiss = { selectedDoctorForBooking = null },
            onConfirm = { slot, complaint, payment ->
                val newCode = "A-00" + (appointments.size + 3)
                val newAppointment = ClinicAppointment(
                    id = "apt-" + System.currentTimeMillis(),
                    queueCode = newCode,
                    patientName = user.displayName,
                    patientEmail = user.email,
                    poli = doctor.poli,
                    doctorName = doctor.name,
                    timeSlot = slot,
                    complaint = complaint,
                    paymentMethod = payment,
                    status = QueueStatus.MENUNGGU
                )
                appointments = listOf(newAppointment) + appointments
                selectedDoctorForBooking = null
                selectedTab = 1
            }
        )
    }
}

@Composable
fun SsoLoginScreen(
    appTitle: String,
    isLoading: Boolean,
    errorMessage: String?,
    onGoogleSignIn: () -> Unit,
    onDemoModeSignIn: () -> Unit
) {
    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(Color(0xFFF8FAFC))
            .padding(24.dp),
        verticalArrangement = Arrangement.Center,
        horizontalAlignment = Alignment.CenterHorizontally
    ) {
        Icon(
            imageVector = Icons.Outlined.LocalHospital,
            contentDescription = null,
            tint = Color(0xFF0F766E),
            modifier = Modifier.size(56.dp)
        )
        Spacer(Modifier.height(16.dp))
        Text(appTitle, style = MaterialTheme.typography.headlineMedium, fontWeight = FontWeight.Bold)
        Spacer(Modifier.height(8.dp))
        Text(
            "Masuk dengan akun Google (SSO) untuk pendaftaran poli, nomor antrean, dan riwayat rekam medis.",
            style = MaterialTheme.typography.bodyMedium,
            color = Color(0xFF475569)
        )
        Spacer(Modifier.height(28.dp))
        Button(
            onClick = onGoogleSignIn,
            enabled = !isLoading,
            modifier = Modifier.fillMaxWidth().height(52.dp),
            shape = RoundedCornerShape(12.dp)
        ) {
            if (isLoading) {
                CircularProgressIndicator(modifier = Modifier.size(20.dp), color = Color.White, strokeWidth = 2.dp)
            } else {
                Text("Masuk dengan Google (SSO)")
            }
        }
        Spacer(Modifier.height(12.dp))
        OutlinedButton(
            onClick = onDemoModeSignIn,
            modifier = Modifier.fillMaxWidth().height(48.dp),
            shape = RoundedCornerShape(12.dp)
        ) {
            Text("Mode Uji Emulator Lab (Tanpa Web Client ID)")
        }
        if (errorMessage != null) {
            Spacer(Modifier.height(16.dp))
            Text(errorMessage, color = MaterialTheme.colorScheme.error, style = MaterialTheme.typography.bodySmall)
        }
    }
}

@Composable
fun HomePoliTab(user: GoogleUserProfile, onBookDoctor: (ClinicDoctor) -> Unit) {
    var selectedPoli by remember { mutableStateOf("Semua") }
    val polis = listOf("Semua", "Poli Umum", "Poli Gigi", "Poli Anak", "Poli KIA")
    val filteredDoctors = remember(selectedPoli) {
        if (selectedPoli == "Semua") ClinicRepository.doctors
        else ClinicRepository.doctors.filter { it.poli == selectedPoli }
    }

    LazyColumn(
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        item {
            Text("Selamat datang, \${user.displayName}", style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.Bold)
            Text("Pilih poli & dokter untuk mendaftar antrean hari ini", color = Color(0xFF64748B), style = MaterialTheme.typography.bodyMedium)
            Spacer(Modifier.height(12.dp))
            LazyRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                items(polis) { poli ->
                    FilterChip(
                        selected = selectedPoli == poli,
                        onClick = { selectedPoli = poli },
                        label = { Text(poli) }
                    )
                }
            }
        }
        items(filteredDoctors) { doc ->
            Card(
                colors = CardDefaults.cardColors(containerColor = Color.White),
                border = BorderStroke(1.dp, Color(0xFFE2E8F0)),
                shape = RoundedCornerShape(16.dp),
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(Modifier.padding(16.dp)) {
                    Text(doc.poli, style = MaterialTheme.typography.labelMedium, color = Color(0xFF0F766E))
                    Text(doc.name, style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.SemiBold)
                    Text("\${doc.specialty} · \${doc.room}", style = MaterialTheme.typography.bodySmall, color = Color(0xFF64748B))
                    Spacer(Modifier.height(6.dp))
                    Text(doc.schedule, style = MaterialTheme.typography.bodySmall)
                    Spacer(Modifier.height(12.dp))
                    Button(
                        onClick = { onBookDoctor(doc) },
                        modifier = Modifier.fillMaxWidth(),
                        shape = RoundedCornerShape(10.dp)
                    ) {
                        Text("Daftar Antrean")
                    }
                }
            }
        }
    }
}

@Composable
fun QueueListTab(appointments: List<ClinicAppointment>) {
    LazyColumn(
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        items(appointments) { apt ->
            Card(
                colors = CardDefaults.cardColors(containerColor = Color.White),
                border = BorderStroke(1.dp, Color(0xFFE2E8F0)),
                shape = RoundedCornerShape(16.dp),
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(Modifier.padding(16.dp)) {
                    Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                        Text("Nomor Antrean \${apt.queueCode}", fontWeight = FontWeight.Bold, color = Color(0xFF0F766E))
                        Text(apt.status.label, fontWeight = FontWeight.SemiBold)
                    }
                    Spacer(Modifier.height(6.dp))
                    Text("\${apt.poli} · \${apt.doctorName}", fontWeight = FontWeight.Medium)
                    Text("Jam \${apt.timeSlot} WIB · \${apt.paymentMethod}", style = MaterialTheme.typography.bodySmall, color = Color(0xFF64748B))
                    Spacer(Modifier.height(4.dp))
                    Text("Keluhan: \${apt.complaint}", style = MaterialTheme.typography.bodySmall)
                }
            }
        }
    }
}

@Composable
fun MedicalRecordsTab(records: List<MedicalRecordItem>) {
    LazyColumn(
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        items(records) { rec ->
            Card(
                colors = CardDefaults.cardColors(containerColor = Color.White),
                border = BorderStroke(1.dp, Color(0xFFE2E8F0)),
                shape = RoundedCornerShape(16.dp),
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(Modifier.padding(16.dp)) {
                    Text("\${rec.visitDate} · \${rec.poli}", style = MaterialTheme.typography.labelMedium, color = Color(0xFF0F766E))
                    Text(rec.diagnosis, style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.SemiBold)
                    Text(rec.doctorName, style = MaterialTheme.typography.bodySmall, color = Color(0xFF64748B))
                    Spacer(Modifier.height(8.dp))
                    Text("Tanda Vital: \${rec.vitalSigns}", style = MaterialTheme.typography.bodySmall)
                    Spacer(Modifier.height(4.dp))
                    Text("Resep Digital: \${rec.prescription}", style = MaterialTheme.typography.bodySmall, fontWeight = FontWeight.Medium)
                }
            }
        }
    }
}

@Composable
fun ProfileSsoTab(user: GoogleUserProfile, onSignOut: () -> Unit) {
    Column(Modifier.fillMaxSize().padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
        Card(
            colors = CardDefaults.cardColors(containerColor = Color.White),
            border = BorderStroke(1.dp, Color(0xFFE2E8F0)),
            shape = RoundedCornerShape(16.dp),
            modifier = Modifier.fillMaxWidth()
        ) {
            Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                Text("Akun Terhubung Google SSO", style = MaterialTheme.typography.labelMedium, color = Color(0xFF0F766E))
                Text(user.displayName, style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.Bold)
                Text(user.email, color = Color(0xFF475569))
                Text("No. Rekam Medis: \${user.medicalRecordNumber}", fontWeight = FontWeight.Medium)
            }
        }
        OutlinedButton(
            onClick = onSignOut,
            modifier = Modifier.fillMaxWidth().height(48.dp),
            shape = RoundedCornerShape(12.dp)
        ) {
            Text("Keluar dari Akun SSO")
        }
    }
}

@Composable
fun BookingDialog(
    doctor: ClinicDoctor,
    onDismiss: () -> Unit,
    onConfirm: (slot: String, complaint: String, payment: String) -> Unit
) {
    var selectedSlot by remember { mutableStateOf(doctor.slots.first()) }
    var complaint by remember { mutableStateOf("") }
    var payment by remember { mutableStateOf("Umum") }

    AlertDialog(
        onDismissRequest = onDismiss,
        title = { Text("Daftar \${doctor.poli}") },
        text = {
            Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                Text("\${doctor.name} · \${doctor.room}", style = MaterialTheme.typography.bodySmall)
                LazyRow(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    items(doctor.slots) { slot ->
                        FilterChip(
                            selected = selectedSlot == slot,
                            onClick = { selectedSlot = slot },
                            label = { Text(slot) }
                        )
                    }
                }
                OutlinedTextField(
                    value = complaint,
                    onValueChange = { complaint = it },
                    label = { Text("Keluhan Singkat") },
                    singleLine = false,
                    maxLines = 2
                )
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    FilterChip(selected = payment == "Umum", onClick = { payment = "Umum" }, label = { Text("Umum") })
                    FilterChip(selected = payment == "BPJS Kesehatan", onClick = { payment = "BPJS Kesehatan" }, label = { Text("BPJS") })
                }
            }
        },
        confirmButton = {
            Button(
                onClick = {
                    onConfirm(selectedSlot, complaint.ifBlank { "Konsultasi dokter" }, payment)
                }
            ) { Text("Konfirmasi") }
        },
        dismissButton = {
            TextButton(onClick = onDismiss) { Text("Batal") }
        }
    )
}
`;
}

function buildXmlLoginActivityKt(
  spec: AndroidStudioVersionSpec,
  packageName: string
): string {
  if (spec.authMode === 'credential-manager') {
    return `package ${packageName}

import android.content.Intent
import android.os.Bundle
import android.view.View
import android.widget.Toast
import androidx.appcompat.app.AppCompatActivity
import androidx.lifecycle.lifecycleScope
import ${packageName}.auth.GoogleSsoManager
import ${packageName}.databinding.ActivityLoginBinding
import kotlinx.coroutines.launch

class LoginActivity : AppCompatActivity() {

    private lateinit var binding: ActivityLoginBinding
    private lateinit var ssoManager: GoogleSsoManager

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        binding = ActivityLoginBinding.inflate(layoutInflater)
        setContentView(binding.root)

        ssoManager = GoogleSsoManager(this)

        binding.btnGoogleSignIn.setOnClickListener {
            binding.progressBar.visibility = View.VISIBLE
            lifecycleScope.launch {
                val result = ssoManager.signInWithGoogle()
                binding.progressBar.visibility = View.GONE
                result.onSuccess { profile ->
                    openMain(profile.displayName, profile.email, profile.medicalRecordNumber)
                }.onFailure { err ->
                    Toast.makeText(this@LoginActivity, err.localizedMessage, Toast.LENGTH_LONG).show()
                }
            }
        }

        binding.btnLabDemo.setOnClickListener {
            openMain("Mahasiswa Uji Lab", "pasien.lab@gmail.com", "RM-2026-0148")
        }
    }

    private fun openMain(name: String, email: String, rmNumber: String) {
        val intent = Intent(this, MainActivity::class.java).apply {
            putExtra("EXTRA_NAME", name)
            putExtra("EXTRA_EMAIL", email)
            putExtra("EXTRA_RM", rmNumber)
        }
        startActivity(intent)
        finish()
    }
}
`;
  }

  return `package ${packageName}

import android.content.Intent
import android.os.Bundle
import android.view.View
import android.widget.Toast
import androidx.activity.result.contract.ActivityResultContracts
import androidx.appcompat.app.AppCompatActivity
import ${packageName}.auth.GoogleSsoManager
import ${packageName}.databinding.ActivityLoginBinding

class LoginActivity : AppCompatActivity() {

    private lateinit var binding: ActivityLoginBinding
    private lateinit var ssoManager: GoogleSsoManager

    private val googleSignInLauncher = registerForActivityResult(
        ActivityResultContracts.StartActivityForResult()
    ) { result ->
        binding.progressBar.visibility = View.GONE
        ssoManager.parseSignInResult(result.data)
            .onSuccess { profile ->
                openMain(profile.displayName, profile.email, profile.medicalRecordNumber)
            }
            .onFailure { err ->
                Toast.makeText(this, "Google Sign-In gagal: \${err.localizedMessage}", Toast.LENGTH_LONG).show()
            }
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        binding = ActivityLoginBinding.inflate(layoutInflater)
        setContentView(binding.root)

        ssoManager = GoogleSsoManager(this)
        ssoManager.getLastSignedInProfile()?.let { existing ->
            openMain(existing.displayName, existing.email, existing.medicalRecordNumber)
            return
        }

        binding.btnGoogleSignIn.setOnClickListener {
            binding.progressBar.visibility = View.VISIBLE
            googleSignInLauncher.launch(ssoManager.getSignInIntent())
        }

        binding.btnLabDemo.setOnClickListener {
            openMain("Mahasiswa Uji Lab", "pasien.lab@gmail.com", "RM-2026-0148")
        }
    }

    private fun openMain(name: String, email: String, rmNumber: String) {
        val intent = Intent(this, MainActivity::class.java).apply {
            putExtra("EXTRA_NAME", name)
            putExtra("EXTRA_EMAIL", email)
            putExtra("EXTRA_RM", rmNumber)
        }
        startActivity(intent)
        finish()
    }
}
`;
}

function buildXmlMainActivityKt(
  spec: AndroidStudioVersionSpec,
  packageName: string
): string {
  const signOutImpl =
    spec.authMode === 'credential-manager'
      ? `lifecycleScope.launch {
                ssoManager.signOut()
                startActivity(Intent(this@MainActivity, LoginActivity::class.java))
                finish()
            }`
      : `ssoManager.signOut {
                startActivity(Intent(this, LoginActivity::class.java))
                finish()
            }`;

  const coroutineImport =
    spec.authMode === 'credential-manager'
      ? `import androidx.lifecycle.lifecycleScope\nimport kotlinx.coroutines.launch`
      : '';

  return `package ${packageName}

import android.content.Intent
import android.os.Bundle
import android.widget.Toast
import androidx.appcompat.app.AlertDialog
import androidx.appcompat.app.AppCompatActivity
import androidx.recyclerview.widget.LinearLayoutManager
${coroutineImport}
import ${packageName}.auth.GoogleSsoManager
import ${packageName}.data.ClinicRepository
import ${packageName}.databinding.ActivityMainBinding
import ${packageName}.model.ClinicDoctor

class MainActivity : AppCompatActivity() {

    private lateinit var binding: ActivityMainBinding
    private lateinit var ssoManager: GoogleSsoManager

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        binding = ActivityMainBinding.inflate(layoutInflater)
        setContentView(binding.root)

        ssoManager = GoogleSsoManager(this)

        val patientName = intent.getStringExtra("EXTRA_NAME") ?: "Pasien"
        val patientEmail = intent.getStringExtra("EXTRA_EMAIL") ?: "-"
        val rmNumber = intent.getStringExtra("EXTRA_RM") ?: "RM-2026-0001"

        binding.tvWelcome.text = "Halo, \$patientName"
        binding.tvUserMeta.text = "\$patientEmail · \$rmNumber"

        binding.rvDoctors.layoutManager = LinearLayoutManager(this)
        binding.rvDoctors.adapter = DoctorAdapter(ClinicRepository.doctors) { doctor ->
            showBookingDialog(doctor, patientName)
        }

        binding.btnSignOut.setOnClickListener {
            ${signOutImpl}
        }
    }

    private fun showBookingDialog(doctor: ClinicDoctor, patientName: String) {
        val slots = doctor.slots.toTypedArray()
        var chosenSlot = slots.first()
        AlertDialog.Builder(this)
            .setTitle("Daftar \${doctor.poli}")
            .setSingleChoiceItems(slots, 0) { _, which ->
                chosenSlot = slots[which]
            }
            .setPositiveButton("Ambil Antrean") { _, _ ->
                binding.tvActiveQueue.text =
                    "Tiket Aktif: A-004 · \${doctor.name} (\${chosenSlot} WIB) · Atas nama \$patientName"
                Toast.makeText(this, "Antrean berhasil dibuat!", Toast.LENGTH_SHORT).show()
            }
            .setNegativeButton("Batal", null)
            .show()
    }
}
`;
}

function buildDoctorAdapterKt(packageName: string): string {
  return `package ${packageName}

import android.view.LayoutInflater
import android.view.ViewGroup
import androidx.recyclerview.widget.RecyclerView
import ${packageName}.databinding.ItemDoctorBinding
import ${packageName}.model.ClinicDoctor

class DoctorAdapter(
    private val items: List<ClinicDoctor>,
    private val onSelect: (ClinicDoctor) -> Unit
) : RecyclerView.Adapter<DoctorAdapter.DoctorViewHolder>() {

    inner class DoctorViewHolder(val binding: ItemDoctorBinding) :
        RecyclerView.ViewHolder(binding.root)

    override fun onCreateViewHolder(parent: ViewGroup, viewType: Int): DoctorViewHolder {
        val binding = ItemDoctorBinding.inflate(LayoutInflater.from(parent.context), parent, false)
        return DoctorViewHolder(binding)
    }

    override fun onBindViewHolder(holder: DoctorViewHolder, position: Int) {
        val item = items[position]
        holder.binding.tvPoli.text = "\${item.poli} · \${item.room}"
        holder.binding.tvDoctorName.text = item.name
        holder.binding.tvSchedule.text = item.schedule
        holder.binding.btnBook.setOnClickListener { onSelect(item) }
    }

    override fun getItemCount(): Int = items.size
}
`;
}

function buildActivityLoginXml(): string {
  return `<?xml version="1.0" encoding="utf-8"?>
<LinearLayout xmlns:android="http://schemas.android.com/apk/res/android"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:background="#F8FAFC"
    android:gravity="center"
    android:orientation="vertical"
    android:padding="24dp">

    <TextView
        android:layout_width="wrap_content"
        android:layout_height="wrap_content"
        android:text="@string/app_name"
        android:textColor="#0F172A"
        android:textSize="26sp"
        android:textStyle="bold" />

    <TextView
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:layout_marginTop="8dp"
        android:gravity="center"
        android:text="Masuk dengan Google Sign-In (SSO) untuk pendaftaran antrean klinik dan rekam medis."
        android:textColor="#475569"
        android:textSize="14sp" />

    <com.google.android.material.button.MaterialButton
        android:id="@+id/btnGoogleSignIn"
        android:layout_width="match_parent"
        android:layout_height="52dp"
        android:layout_marginTop="28dp"
        android:backgroundTint="#0F766E"
        android:text="Masuk dengan Google (SSO)"
        android:textAllCaps="false" />

    <com.google.android.material.button.MaterialButton
        android:id="@+id/btnLabDemo"
        style="@style/Widget.Material3.Button.OutlinedButton"
        android:layout_width="match_parent"
        android:layout_height="48dp"
        android:layout_marginTop="12dp"
        android:text="Mode Uji Emulator Lab"
        android:textAllCaps="false" />

    <ProgressBar
        android:id="@+id/progressBar"
        android:layout_width="wrap_content"
        android:layout_height="wrap_content"
        android:layout_marginTop="16dp"
        android:visibility="gone" />
</LinearLayout>
`;
}

function buildActivityMainXml(): string {
  return `<?xml version="1.0" encoding="utf-8"?>
<LinearLayout xmlns:android="http://schemas.android.com/apk/res/android"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:background="#F8FAFC"
    android:orientation="vertical"
    android:padding="16dp">

    <LinearLayout
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:gravity="center_vertical"
        android:orientation="horizontal">

        <LinearLayout
            android:layout_width="0dp"
            android:layout_height="wrap_content"
            android:layout_weight="1"
            android:orientation="vertical">

            <TextView
                android:id="@+id/tvWelcome"
                android:layout_width="wrap_content"
                android:layout_height="wrap_content"
                android:text="Halo, Pasien"
                android:textColor="#0F172A"
                android:textSize="20sp"
                android:textStyle="bold" />

            <TextView
                android:id="@+id/tvUserMeta"
                android:layout_width="wrap_content"
                android:layout_height="wrap_content"
                android:text="email@gmail.com · RM-2026-0148"
                android:textColor="#64748B"
                android:textSize="12sp" />
        </LinearLayout>

        <com.google.android.material.button.MaterialButton
            android:id="@+id/btnSignOut"
            style="@style/Widget.Material3.Button.OutlinedButton"
            android:layout_width="wrap_content"
            android:layout_height="40dp"
            android:text="Keluar"
            android:textAllCaps="false" />
    </LinearLayout>

    <TextView
        android:id="@+id/tvActiveQueue"
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:layout_marginTop="14dp"
        android:background="#CCFBF1"
        android:padding="12dp"
        android:text="Belum ada antrean aktif. Pilih dokter di bawah untuk mendaftar."
        android:textColor="#115E59"
        android:textSize="13sp" />

    <androidx.recyclerview.widget.RecyclerView
        android:id="@+id/rvDoctors"
        android:layout_width="match_parent"
        android:layout_height="0dp"
        android:layout_marginTop="12dp"
        android:layout_weight="1" />
</LinearLayout>
`;
}

function buildItemDoctorXml(): string {
  return `<?xml version="1.0" encoding="utf-8"?>
<com.google.android.material.card.MaterialCardView xmlns:android="http://schemas.android.com/apk/res/android"
    xmlns:app="http://schemas.android.com/apk/res-auto"
    android:layout_width="match_parent"
    android:layout_height="wrap_content"
    android:layout_marginBottom="10dp"
    app:cardBackgroundColor="#FFFFFF"
    app:cardCornerRadius="14dp"
    app:strokeColor="#E2E8F0"
    app:strokeWidth="1dp">

    <LinearLayout
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:orientation="vertical"
        android:padding="16dp">

        <TextView
            android:id="@+id/tvPoli"
            android:layout_width="wrap_content"
            android:layout_height="wrap_content"
            android:text="Poli Umum · Ruang 01"
            android:textColor="#0F766E"
            android:textSize="12sp"
            android:textStyle="bold" />

        <TextView
            android:id="@+id/tvDoctorName"
            android:layout_width="wrap_content"
            android:layout_height="wrap_content"
            android:layout_marginTop="2dp"
            android:text="dr. Rina Wijaya"
            android:textColor="#0F172A"
            android:textSize="16sp"
            android:textStyle="bold" />

        <TextView
            android:id="@+id/tvSchedule"
            android:layout_width="wrap_content"
            android:layout_height="wrap_content"
            android:layout_marginTop="4dp"
            android:text="Senin - Sabtu · 08:00 - 14:00"
            android:textColor="#64748B"
            android:textSize="13sp" />

        <com.google.android.material.button.MaterialButton
            android:id="@+id/btnBook"
            android:layout_width="match_parent"
            android:layout_height="44dp"
            android:layout_marginTop="12dp"
            android:backgroundTint="#0F766E"
            android:text="Daftar Antrean"
            android:textAllCaps="false" />
    </LinearLayout>
</com.google.android.material.card.MaterialCardView>
`;
}

function buildLabReadme(
  spec: AndroidStudioVersionSpec,
  config: AndroidProjectConfig,
  packageName: string
): string {
  return `# ${config.appName} — Project Android Studio Laboratorium

Project ini dikonfigurasi khusus untuk **Android Studio ${spec.codename} (${spec.versionNumber})**.

## Spesifikasi Build
- **Android Gradle Plugin (AGP):** ${spec.agpVersion}
- **Gradle Wrapper:** ${spec.gradleVersion}
- **Kotlin:** ${spec.kotlinVersion}
- **JDK:** ${spec.jdkVersion}
- **Compile / Target SDK:** API ${spec.compileSdk} (Min SDK ${spec.minSdk})
- **Package Name:** \`${packageName}\`
- **UI Framework:** ${config.framework === 'compose' ? 'Jetpack Compose (Material 3)' : 'XML Layouts + ViewBinding'}
- **Google Sign-In SSO:** ${spec.authLibraryNote}

## Langkah Menjalankan di Laptop / Komputer Laboratorium
1. Ekstrak file ZIP ini ke folder kerja Anda (hindari path yang mengandung spasi panjang).
2. Buka **Android Studio ${spec.codename}**, pilih **File -> Open...**, lalu pilih folder hasil ekstrak.
3. Pastikan **Settings -> Build, Execution, Deployment -> Build Tools -> Gradle -> Gradle JDK** diset ke **JDK ${spec.jdkVersion}**.
4. Untuk mengaktifkan **Google Sign-In SSO**:
   - Jalankan \`./gradlew signingReport\` di Terminal Android Studio untuk menyalin **SHA-1** debug keystore PC lab.
   - Di Google Cloud Console -> APIs & Services -> Credentials:
     1. Buat **OAuth Client ID** tipe **Android** dengan package \`${packageName}\` dan **SHA-1** dari PC lab.
     2. Buat **OAuth Client ID** tipe **Web application**, lalu salin Client ID-nya ke \`app/src/main/res/values/strings.xml\` pada key \`google_web_client_id\`.
5. Jalankan di Emulator (pastikan system image memiliki **Google Play** / Google APIs) atau HP Android via USB Debugging.
`;
}

export function generateAndroidStudioProject(
  config: AndroidProjectConfig
): GeneratedProjectFile[] {
  const spec = getStudioVersionSpec(config.studioId);
  const packageName = sanitizePackageName(config.packageName);
  const pkgPath = packageName.replace(/\./g, '/');
  const appName = config.appName.trim() || 'Klinik Sehat';

  const files: GeneratedProjectFile[] = [
    {
      path: 'README_LAB.md',
      language: 'markdown',
      description: 'Panduan instalasi di komputer lab & konfigurasi Google Sign-In SSO',
      content: buildLabReadme(spec, config, packageName),
    },
    {
      path: 'settings.gradle.kts',
      language: 'gradle',
      description: 'Konfigurasi repository Google & Maven Central',
      content: buildSettingsGradle(appName),
    },
    {
      path: 'build.gradle.kts',
      language: 'gradle',
      description: `Root Gradle build (${spec.codename} · AGP ${spec.agpVersion})`,
      content: buildRootBuildGradle(spec, config.framework),
    },
    {
      path: 'gradle.properties',
      language: 'properties',
      description: 'Alokasi memori JVM 2GB untuk komputer lab',
      content: buildGradleProperties(),
    },
    {
      path: 'gradle/wrapper/gradle-wrapper.properties',
      language: 'properties',
      description: `Gradle Wrapper versi ${spec.gradleVersion}`,
      content: buildGradleWrapperProperties(spec),
    },
  ];

  if (spec.usesVersionCatalog) {
    files.push({
      path: 'gradle/libs.versions.toml',
      language: 'toml',
      description: 'Gradle Version Catalog terpusat',
      content: buildLibsVersionsToml(spec, config.framework),
    });
  }

  files.push(
    {
      path: 'app/build.gradle.kts',
      language: 'gradle',
      description: `Konfigurasi modul app (SDK ${spec.compileSdk}, Kotlin ${spec.kotlinVersion})`,
      content: buildAppBuildGradle(spec, config.framework, packageName),
    },
    {
      path: 'app/proguard-rules.pro',
      language: 'properties',
      description: 'Aturan ProGuard standar rilis',
      content: `# Pertahankan model klinik saat build release\n-keep class ${packageName}.model.** { *; }\n`,
    },
    {
      path: 'app/src/main/AndroidManifest.xml',
      language: 'xml',
      description: 'Deklarasi izin internet & Activity utama',
      content: buildManifest(config.framework),
    },
    {
      path: 'app/src/main/res/values/strings.xml',
      language: 'xml',
      description: 'Nama aplikasi & Google Web Client ID untuk SSO',
      content: buildStringsXml(appName, config.webClientId),
    },
    {
      path: 'app/src/main/res/values/themes.xml',
      language: 'xml',
      description: 'Tema warna Klinik Sehat (Teal Medis)',
      content: buildThemesXml(config.framework),
    },
    {
      path: `app/src/main/java/${pkgPath}/model/ClinicModels.kt`,
      language: 'kotlin',
      description: 'Data class Pasien SSO, Dokter, Antrean & Rekam Medis',
      content: buildClinicModelsKt(packageName),
    },
    {
      path: `app/src/main/java/${pkgPath}/data/ClinicRepository.kt`,
      language: 'kotlin',
      description: 'Sumber data Poli, jadwal dokter & riwayat klinis',
      content: buildClinicRepositoryKt(packageName),
    },
    {
      path: `app/src/main/java/${pkgPath}/auth/GoogleSsoManager.kt`,
      language: 'kotlin',
      description: `Autentikasi Google Sign-In SSO (${spec.authLibraryNote})`,
      content: buildGoogleSsoManagerKt(spec, packageName),
    }
  );

  if (config.framework === 'compose') {
    files.push({
      path: `app/src/main/java/${pkgPath}/MainActivity.kt`,
      language: 'kotlin',
      description: 'UI Jetpack Compose Material 3 (SSO Login, Poli, Antrean, Rekam Medis)',
      content: buildComposeMainActivityKt(spec, packageName, appName),
    });
  } else {
    files.push(
      {
        path: `app/src/main/java/${pkgPath}/LoginActivity.kt`,
        language: 'kotlin',
        description: 'Activity Login Google Sign-In SSO (ViewBinding)',
        content: buildXmlLoginActivityKt(spec, packageName),
      },
      {
        path: `app/src/main/java/${pkgPath}/MainActivity.kt`,
        language: 'kotlin',
        description: 'Activity Utama Klinik & Pendaftaran Antrean (ViewBinding)',
        content: buildXmlMainActivityKt(spec, packageName),
      },
      {
        path: `app/src/main/java/${pkgPath}/DoctorAdapter.kt`,
        language: 'kotlin',
        description: 'RecyclerView Adapter daftar dokter klinik',
        content: buildDoctorAdapterKt(packageName),
      },
      {
        path: 'app/src/main/res/layout/activity_login.xml',
        language: 'xml',
        description: 'Layout XML layar masuk Google Sign-In SSO',
        content: buildActivityLoginXml(),
      },
      {
        path: 'app/src/main/res/layout/activity_main.xml',
        language: 'xml',
        description: 'Layout XML beranda pasien & antrean aktif',
        content: buildActivityMainXml(),
      },
      {
        path: 'app/src/main/res/layout/item_doctor.xml',
        language: 'xml',
        description: 'Layout kartu item dokter pada RecyclerView',
        content: buildItemDoctorXml(),
      }
    );
  }

  return files;
}

export async function downloadAndroidProjectZip(config: AndroidProjectConfig): Promise<void> {
  const files = generateAndroidStudioProject(config);
  const spec = getStudioVersionSpec(config.studioId);
  const zip = new JSZip();
  const folderName = `KlinikSehat-${spec.codename}-${config.framework}`;
  const root = zip.folder(folderName);

  if (!root) return;

  for (const file of files) {
    root.file(file.path, file.content);
  }

  const blob = await zip.generateAsync({ type: 'blob' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${folderName}.zip`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
