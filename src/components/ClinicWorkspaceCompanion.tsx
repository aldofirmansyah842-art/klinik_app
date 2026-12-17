import { ArrowRight, CheckCircle2, Code2, Cpu, RefreshCw, Users } from 'lucide-react';
import { ANDROID_STUDIO_VERSIONS, getStudioVersionSpec } from '../data/androidStudioVersions';
import {
  AndroidProjectConfig,
  AndroidStudioId,
  Appointment,
  QueueStatus,
} from '../types/clinic';

interface ClinicWorkspaceCompanionProps {
  appointments: Appointment[];
  projectConfig: AndroidProjectConfig;
  onChangeStudioId: (id: AndroidStudioId) => void;
  onAdvanceQueueStatus: (appointmentId: string) => void;
  onResetDemoData: () => void;
  onOpenProjectExplorer: () => void;
  onOpenSsoGuide: () => void;
}

const NEXT_STATUS_LABEL: Record<QueueStatus, string | null> = {
  Menunggu: 'Panggil ke Poli',
  Diperiksa: 'Kirim ke Farmasi',
  Farmasi: 'Selesaikan Kunjungan',
  Selesai: null,
};

export function ClinicWorkspaceCompanion({
  appointments,
  projectConfig,
  onChangeStudioId,
  onAdvanceQueueStatus,
  onResetDemoData,
  onOpenProjectExplorer,
  onOpenSsoGuide,
}: ClinicWorkspaceCompanionProps) {
  const spec = getStudioVersionSpec(projectConfig.studioId);

  const waitingCount = appointments.filter((a) => a.status === 'Menunggu').length;
  const activeCount = appointments.filter((a) => a.status === 'Diperiksa' || a.status === 'Farmasi').length;
  const doneCount = appointments.filter((a) => a.status === 'Selesai').length;

  return (
    <div className="space-y-6">
      {/* Lab Version Quick Matcher */}
      <section className="bg-white rounded-2xl border border-slate-200 p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-teal-700 mb-1">
              Penyesuaian Komputer Laboratorium
            </p>
            <h2 className="text-xl font-bold text-slate-900 font-display">
              Pilih Versi Android Studio di Lab
            </h2>
            <p className="text-sm text-slate-600 mt-1 max-w-2xl">
              Sesuaikan versi AGP, Gradle, Kotlin, dan SDK Google Sign-In SSO agar project langsung terbuka tanpa error sinkronisasi di komputer laboratorium.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenProjectExplorer}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-teal-800 bg-teal-50 hover:bg-teal-100 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            <Code2 className="w-4 h-4" />
            <span>Buka Kode Kotlin & Gradle</span>
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {ANDROID_STUDIO_VERSIONS.map((v) => {
            const selected = v.id === projectConfig.studioId;
            return (
              <button
                key={v.id}
                type="button"
                onClick={() => onChangeStudioId(v.id)}
                className={`px-3 py-2.5 rounded-xl border text-left transition-all ${
                  selected
                    ? 'bg-teal-700 text-white border-teal-700'
                    : 'bg-slate-50 text-slate-800 border-slate-200 hover:bg-slate-100'
                }`}
              >
                <div className="text-xs font-bold truncate">{v.codename}</div>
                <div
                  className={`text-[11px] font-mono tabular-nums mt-0.5 ${
                    selected ? 'text-teal-100' : 'text-slate-500'
                  }`}
                >
                  {v.versionNumber}
                </div>
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-3 border-t border-slate-100 text-xs">
          <div>
            <span className="text-slate-500 block">AGP / Gradle</span>
            <span className="font-mono font-semibold text-slate-900 tabular-nums">
              {spec.agpVersion} / {spec.gradleVersion}
            </span>
          </div>
          <div>
            <span className="text-slate-500 block">Kotlin / JDK</span>
            <span className="font-mono font-semibold text-slate-900 tabular-nums">
              {spec.kotlinVersion} / JDK {spec.jdkVersion}
            </span>
          </div>
          <div>
            <span className="text-slate-500 block">Compile / Target SDK</span>
            <span className="font-mono font-semibold text-slate-900 tabular-nums">
              API {spec.compileSdk} (Min {spec.minSdk})
            </span>
          </div>
          <div>
            <span className="text-slate-500 block">Google Sign-In API</span>
            <span className="font-semibold text-slate-900 truncate block">
              {spec.authMode === 'credential-manager'
                ? 'Credential Manager'
                : 'GoogleSignInClient'}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100 text-xs text-slate-600">
          <div className="flex items-start gap-2 max-w-xl">
            <Cpu className="w-4 h-4 text-teal-700 shrink-0 mt-0.5" />
            <span>{spec.labTip}</span>
          </div>
          <button
            type="button"
            onClick={onOpenSsoGuide}
            className="inline-flex items-center gap-1 font-semibold text-teal-700 hover:underline whitespace-nowrap shrink-0"
          >
            <span>Panduan Setup Google SSO</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </section>

      {/* Live Clinic Queue Desk (Admin / Petugas Klinik Simulation) */}
      <section className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-teal-700 mb-1">
              Simulasi Loket & Dokter Klinik
            </p>
            <h2 className="text-xl font-bold text-slate-900 font-display">
              Papan Antrean Poli Langsung
            </h2>
          </div>

          <button
            type="button"
            onClick={onResetDemoData}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Reset Data Uji</span>
          </button>
        </div>

        {/* Summary Counters */}
        <div className="grid grid-cols-3 gap-4 py-3 border-y border-slate-100">
          <div>
            <span className="text-xs text-slate-500 block">Menunggu Poli</span>
            <span className="text-2xl font-bold text-slate-900 font-display tabular-nums">
              {waitingCount}
            </span>
          </div>
          <div>
            <span className="text-xs text-slate-500 block">Sedang Dilayani</span>
            <span className="text-2xl font-bold text-teal-700 font-display tabular-nums">
              {activeCount}
            </span>
          </div>
          <div>
            <span className="text-xs text-slate-500 block">Selesai Hari Ini</span>
            <span className="text-2xl font-bold text-slate-700 font-display tabular-nums">
              {doneCount}
            </span>
          </div>
        </div>

        {appointments.length === 0 ? (
          <div className="py-8 text-center text-sm text-slate-500">
            <Users className="w-7 h-7 mx-auto mb-2 text-slate-400" />
            Belum ada pasien terdaftar dalam antrean hari ini.
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {appointments.map((apt) => {
              const nextLabel = NEXT_STATUS_LABEL[apt.status];
              return (
                <div
                  key={apt.id}
                  className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2.5">
                      <span className="font-mono text-sm font-bold text-teal-800 tabular-nums">
                        {apt.queueCode}
                      </span>
                      <span className="text-sm font-semibold text-slate-900 truncate">
                        {apt.patientName}
                      </span>
                      <span className="text-xs text-slate-400">·</span>
                      <span className="text-xs font-medium text-slate-600">
                        {apt.status}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5 truncate">
                      {apt.poli} · {apt.doctorName} · {apt.timeSlot} WIB · {apt.paymentMethod}
                    </p>
                  </div>

                  <div className="shrink-0">
                    {nextLabel ? (
                      <button
                        type="button"
                        onClick={() => onAdvanceQueueStatus(apt.id)}
                        className="px-3 py-1.5 text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-teal-700 hover:text-white rounded-lg transition-colors whitespace-nowrap"
                      >
                        {nextLabel}
                      </button>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500">
                        <CheckCircle2 className="w-3.5 h-3.5 text-teal-700" />
                        <span>Tuntas</span>
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
