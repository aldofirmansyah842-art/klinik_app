import { useState } from 'react';
import { AlertTriangle, Check, Copy, KeyRound, ShieldCheck, Terminal } from 'lucide-react';
import { getStudioVersionSpec } from '../data/androidStudioVersions';
import { AndroidProjectConfig } from '../types/clinic';

interface GoogleSsoGuideViewProps {
  config: AndroidProjectConfig;
}

type OsTarget = 'gradle' | 'windows' | 'mac-linux';

export function GoogleSsoGuideView({ config }: GoogleSsoGuideViewProps) {
  const [osTarget, setOsTarget] = useState<OsTarget>('gradle');
  const [copiedCmd, setCopiedCmd] = useState(false);
  const spec = getStudioVersionSpec(config.studioId);

  const sha1Commands: Record<OsTarget, { label: string; cmd: string; note: string }> = {
    gradle: {
      label: 'Terminal Android Studio (Paling Mudah)',
      cmd: './gradlew signingReport',
      note: 'Jalankan di tab Terminal bawaan Android Studio. Salin nilai SHA1 di bawah Variant: debug.',
    },
    windows: {
      label: 'Windows Lab PC (PowerShell / CMD)',
      cmd: 'keytool -list -v -keystore "%USERPROFILE%\\.android\\debug.keystore" -alias androiddebugkey -storepass android -keypass android',
      note: 'Cocok jika terminal Gradle sedang offline. Jalankan di Command Prompt atau PowerShell.',
    },
    'mac-linux': {
      label: 'Linux / macOS Lab PC',
      cmd: 'keytool -list -v -keystore ~/.android/debug.keystore -alias androiddebugkey -storepass android -keypass android',
      note: 'Menampilkan sidik jari sertifikat debug (SHA-1 dan SHA-256) pada komputer lab Linux/Mac.',
    },
  };

  const activeCommand = sha1Commands[osTarget];

  const handleCopyCommand = async () => {
    await navigator.clipboard.writeText(activeCommand.cmd);
    setCopiedCmd(true);
    setTimeout(() => setCopiedCmd(false), 1800);
  };

  return (
    <div className="space-y-6">
      <section className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3">
        <p className="text-xs font-semibold text-teal-700">
          Nilai Tambah SSO · Google Sign-In
        </p>
        <h1 className="text-2xl font-bold text-slate-900 font-display">
          Panduan Konfigurasi Akun SSO Google Sign-In di Lab
        </h1>
        <p className="text-sm text-slate-600 max-w-3xl leading-relaxed">
          Project Anda saat ini dikonfigurasi untuk{' '}
          <span className="font-semibold text-slate-900">
            Android Studio {spec.codename} ({spec.versionNumber})
          </span>{' '}
          menggunakan{' '}
          <span className="font-semibold text-slate-900">{spec.authLibraryNote}</span>. Ikuti 3 langkah di bawah ini agar tombol Masuk dengan Google berjalan sempurna di emulator maupun HP uji coba.
        </p>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Step 1 & 2 */}
        <div className="lg:col-span-7 space-y-6">
          <section className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
            <div className="flex items-center gap-2.5">
              <Terminal className="w-5 h-5 text-teal-700" />
              <h2 className="text-lg font-bold text-slate-900 font-display">
                01. Ambil SHA-1 Debug Keystore Komputer Lab
              </h2>
            </div>
            <p className="text-sm text-slate-600 leading-relaxed">
              Setiap laptop/komputer lab memiliki file <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">debug.keystore</code> berbeda. Daftarkan SHA-1 komputer yang dipakai untuk membuild APK agar Google tidak menolak autentikasi.
            </p>

            <div className="flex flex-wrap gap-1.5 p-1 bg-slate-100 rounded-xl w-fit">
              {(
                [
                  { id: 'gradle', label: 'Gradle Terminal' },
                  { id: 'windows', label: 'Windows CMD' },
                  { id: 'mac-linux', label: 'Linux / macOS' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setOsTarget(tab.id)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
                    osTarget === tab.id
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="bg-slate-950 rounded-xl p-4 text-slate-100 space-y-2">
              <div className="flex items-center justify-between gap-3">
                <span className="text-[11px] text-slate-400">{activeCommand.label}</span>
                <button
                  type="button"
                  onClick={handleCopyCommand}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium bg-slate-800 hover:bg-slate-700 rounded-md"
                >
                  {copiedCmd ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-teal-400" />
                      <span>Tersalin</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Salin</span>
                    </>
                  )}
                </button>
              </div>
              <pre className="text-xs font-mono text-teal-300 overflow-x-auto">
                <code>{activeCommand.cmd}</code>
              </pre>
            </div>
            <p className="text-xs text-slate-500">{activeCommand.note}</p>
          </section>

          <section className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
            <div className="flex items-center gap-2.5">
              <KeyRound className="w-5 h-5 text-teal-700" />
              <h2 className="text-lg font-bold text-slate-900 font-display">
                02. Buat 2 OAuth Client ID di Google Cloud Console
              </h2>
            </div>

            <div className="space-y-4 text-sm text-slate-600">
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
                <h3 className="font-semibold text-slate-900">
                  A. OAuth Client Tipe Android
                </h3>
                <p className="text-xs leading-relaxed">
                  Masukkan Package Name{' '}
                  <code className="font-mono bg-white px-1.5 py-0.5 rounded border border-slate-200 text-slate-900">
                    {config.packageName || 'com.klinik.sehat'}
                  </code>{' '}
                  dan tempelkan SHA-1 dari Langkah 01. Klien ini mengizinkan aplikasi Android Anda memanggil layar akun Google.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-teal-50/70 border border-teal-200 space-y-1.5">
                <h3 className="font-semibold text-teal-950">
                  B. OAuth Client Tipe Web Application (Wajib untuk ID Token!)
                </h3>
                <p className="text-xs text-teal-900 leading-relaxed">
                  Salin Client ID dari tipe <strong>Web application</strong> (bukan Android Client ID!), lalu tempel ke{' '}
                  <code className="font-mono bg-white px-1.5 py-0.5 rounded border border-teal-200">
                    res/values/strings.xml
                  </code>{' '}
                  pada <code className="font-mono">google_web_client_id</code>. Ini dibutuhkan oleh{' '}
                  <code className="font-mono">
                    {spec.authMode === 'credential-manager'
                      ? 'setServerClientId(...)'
                      : 'requestIdToken(...)'}
                  </code>{' '}
                  untuk memverifikasi sesi SSO.
                </p>
              </div>
            </div>
          </section>
        </div>

        {/* Step 3: Troubleshooting Checklist */}
        <aside className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
          <div className="flex items-center gap-2.5">
            <AlertTriangle className="w-5 h-5 text-amber-600" />
            <h2 className="text-lg font-bold text-slate-900 font-display">
              03. Solusi Masalah Umum Lab
            </h2>
          </div>

          <div className="divide-y divide-slate-100 text-xs space-y-3">
            <div className="pt-1 space-y-1">
              <div className="font-semibold text-slate-900">
                ApiException: 10 (DEVELOPER_ERROR)
              </div>
              <p className="text-slate-600 leading-relaxed">
                Penyebab: SHA-1 komputer lab belum didaftarkan di OAuth Android Client ID, atau Anda salah memasukkan Android Client ID ke <code className="font-mono">google_web_client_id</code> (harus Web Client ID).
              </p>
            </div>

            <div className="pt-3 space-y-1">
              <div className="font-semibold text-slate-900">
                NoCredentialException di Emulator
              </div>
              <p className="text-slate-600 leading-relaxed">
                Pastikan Emulator AVD menggunakan system image berlabel ikon <strong>Google Play</strong> dan Anda sudah login minimal 1 akun Gmail di menu Settings → Google pada emulator tersebut.
              </p>
            </div>

            <div className="pt-3 space-y-1">
              <div className="font-semibold text-slate-900">
                Gradle Sync Gagal karena Versi Java
              </div>
              <p className="text-slate-600 leading-relaxed">
                Untuk Android Studio {spec.codename}, buka File → Settings → Build Tools → Gradle dan pastikan Gradle JDK diset ke <strong>JDK {spec.jdkVersion}</strong>.
              </p>
            </div>

            <div className="pt-3 space-y-1">
              <div className="font-semibold text-slate-900 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-teal-700" />
                <span>Mode Uji Cepat Tanpa Cloud Console</span>
              </div>
              <p className="text-slate-600 leading-relaxed">
                Project hasil unduhan sudah dilengkapi tombol <strong>Mode Uji Emulator Lab</strong> pada layar login agar demo alur klinik tetap dapat dipresentasikan meskipun jaringan lab memblokir Google OAuth.
              </p>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
