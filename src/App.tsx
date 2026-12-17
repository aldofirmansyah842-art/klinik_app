import { useEffect, useState } from 'react';
import { AndroidClinicSimulator } from './components/AndroidClinicSimulator';
import { AndroidStudioProjectView } from './components/AndroidStudioProjectView';
import { ClinicWorkspaceCompanion } from './components/ClinicWorkspaceCompanion';
import { GoogleSsoGuideView } from './components/GoogleSsoGuideView';
import { GoogleSsoModal } from './components/GoogleSsoModal';
import { AppSection, TopBar } from './components/TopBar';
import { POLI_LIST } from './data/clinicSeed';
import {
  INITIAL_APPOINTMENTS,
  INITIAL_MEDICAL_RECORDS,
  PRESET_GOOGLE_ACCOUNTS,
} from './data/clinicSeed';
import {
  AndroidProjectConfig,
  AndroidStudioId,
  Appointment,
  ClinicDoctor,
  GoogleAccountProfile,
  MedicalRecord,
  PaymentMethod,
  QueueStatus,
} from './types/clinic';
import { downloadAndroidProjectZip } from './utils/androidProjectGenerator';

const STORAGE_KEYS = {
  accounts: 'klinik_sehat_sso_accounts_v1',
  activeAccountId: 'klinik_sehat_active_uid_v1',
  appointments: 'klinik_sehat_appointments_v1',
  records: 'klinik_sehat_records_v1',
  projectConfig: 'klinik_sehat_android_config_v1',
};

const DEFAULT_PROJECT_CONFIG: AndroidProjectConfig = {
  studioId: 'jellyfish',
  framework: 'compose',
  appName: 'Klinik Sehat',
  packageName: 'com.klinik.sehat',
  webClientId: '',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [activeSection, setActiveSection] = useState<AppSection>('simulator');

  const [accounts, setAccounts] = useState<GoogleAccountProfile[]>(() =>
    readStorage<GoogleAccountProfile[]>(STORAGE_KEYS.accounts, PRESET_GOOGLE_ACCOUNTS)
  );
  const [activeAccountId, setActiveAccountId] = useState<string | null>(() =>
    readStorage<string | null>(STORAGE_KEYS.activeAccountId, PRESET_GOOGLE_ACCOUNTS[0].id)
  );
  const [appointments, setAppointments] = useState<Appointment[]>(() =>
    readStorage<Appointment[]>(STORAGE_KEYS.appointments, INITIAL_APPOINTMENTS)
  );
  const [medicalRecords, setMedicalRecords] = useState<MedicalRecord[]>(() =>
    readStorage<MedicalRecord[]>(STORAGE_KEYS.records, INITIAL_MEDICAL_RECORDS)
  );
  const [projectConfig, setProjectConfig] = useState<AndroidProjectConfig>(() =>
    readStorage<AndroidProjectConfig>(STORAGE_KEYS.projectConfig, DEFAULT_PROJECT_CONFIG)
  );

  const [isSsoModalOpen, setIsSsoModalOpen] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.accounts, JSON.stringify(accounts));
  }, [accounts]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.activeAccountId, JSON.stringify(activeAccountId));
  }, [activeAccountId]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.appointments, JSON.stringify(appointments));
  }, [appointments]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.records, JSON.stringify(medicalRecords));
  }, [medicalRecords]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.projectConfig, JSON.stringify(projectConfig));
  }, [projectConfig]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3200);
  };

  const currentUser = accounts.find((a) => a.id === activeAccountId) ?? null;

  const handleSelectSsoAccount = (account: GoogleAccountProfile) => {
    setActiveAccountId(account.id);
    setIsSsoModalOpen(false);
    showToast(`Masuk sebagai ${account.name} (${account.medicalRecordNumber})`);
  };

  const handleCreateSsoAccount = (name: string, email: string, phone: string) => {
    const existing = accounts.find(
      (a) => a.email.toLowerCase() === email.toLowerCase()
    );
    if (existing) {
      setActiveAccountId(existing.id);
      setIsSsoModalOpen(false);
      showToast(`Akun Google ${email} sudah terdaftar, berhasil masuk.`);
      return;
    }

    const parts = name.trim().split(/\s+/);
    const initials =
      parts.length >= 2
        ? `${parts[0][0]}${parts[1][0]}`.toUpperCase()
        : name.slice(0, 2).toUpperCase();
    const randomRm = Math.floor(1000 + Math.random() * 9000);

    const newAccount: GoogleAccountProfile = {
      id: `sso-${Date.now()}`,
      name,
      email,
      avatarColor: '#0F766E',
      initials,
      medicalRecordNumber: `RM-2026-${randomRm}`,
      nik: 'Belum dilengkapi',
      bloodType: '-',
      allergies: 'Belum ada catatan alergi',
      phone,
      isGoogleVerified: true,
    };

    setAccounts((prev) => [...prev, newAccount]);
    setActiveAccountId(newAccount.id);
    setIsSsoModalOpen(false);
    showToast(`Akun SSO baru dibuat: ${newAccount.medicalRecordNumber}`);
  };

  const handleSignOut = () => {
    setActiveAccountId(null);
    showToast('Sesi akun Google SSO ditutup.');
  };

  const handleUpdateProfile = (updates: Partial<GoogleAccountProfile>) => {
    if (!currentUser) return;
    setAccounts((prev) =>
      prev.map((acc) => (acc.id === currentUser.id ? { ...acc, ...updates } : acc))
    );
    showToast('Data profil pasien diperbarui.');
  };

  const handleCreateAppointment = (data: {
    doctor: ClinicDoctor;
    date: string;
    timeSlot: string;
    complaint: string;
    paymentMethod: PaymentMethod;
  }) => {
    if (!currentUser) return;
    const poliMeta = POLI_LIST.find((p) => p.name === data.doctor.poli);
    const prefix = poliMeta?.prefix ?? 'A';
    const existingForPoli = appointments.filter((a) => a.poli === data.doctor.poli).length;
    const queueNum = String(existingForPoli + 1).padStart(3, '0');
    const queueCode = `${prefix}-${queueNum}`;

    const now = new Date();
    const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(
      now.getMinutes()
    ).padStart(2, '0')} WIB`;

    const newAppointment: Appointment = {
      id: `apt-${Date.now()}`,
      queueCode,
      patientName: currentUser.name,
      patientEmail: currentUser.email,
      medicalRecordNumber: currentUser.medicalRecordNumber,
      poli: data.doctor.poli,
      doctorId: data.doctor.id,
      doctorName: data.doctor.name,
      date: data.date,
      timeSlot: data.timeSlot,
      complaint: data.complaint,
      paymentMethod: data.paymentMethod,
      status: 'Menunggu',
      createdAt: timeStr,
    };

    setAppointments((prev) => [newAppointment, ...prev]);
    showToast(`Nomor antrean ${queueCode} untuk ${data.doctor.poli} berhasil dibuat.`);
  };

  const handleAdvanceQueueStatus = (appointmentId: string) => {
    const order: QueueStatus[] = ['Menunggu', 'Diperiksa', 'Farmasi', 'Selesai'];
    setAppointments((prev) =>
      prev.map((apt) => {
        if (apt.id !== appointmentId) return apt;
        const idx = order.indexOf(apt.status);
        const nextStatus = order[Math.min(idx + 1, order.length - 1)];
        return { ...apt, status: nextStatus };
      })
    );
  };

  const handleResetDemoData = () => {
    setAppointments(INITIAL_APPOINTMENTS);
    setMedicalRecords(INITIAL_MEDICAL_RECORDS);
    showToast('Data antrean dan rekam medis dikembalikan ke kondisi awal.');
  };

  const handleDownloadProject = async () => {
    setIsDownloading(true);
    try {
      await downloadAndroidProjectZip(projectConfig);
      showToast('File ZIP project Android Studio berhasil diunduh.');
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <div id="top" className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <TopBar
        activeSection={activeSection}
        onSelectSection={setActiveSection}
        onDownloadProject={handleDownloadProject}
        isDownloading={isDownloading}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeSection === 'simulator' && (
          <div className="space-y-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div className="max-w-2xl">
                <p className="text-xs font-semibold text-teal-700 mb-1.5">
                  Pratinjau Interaktif & Lab Android Studio
                </p>
                <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 font-display tracking-tight">
                  Aplikasi Klinik Android dengan Akun SSO Google
                </h1>
                <p className="text-sm sm:text-base text-slate-600 mt-1.5 leading-relaxed">
                  Uji alur login Google Sign-In, pendaftaran antrean poli, dan rekam medis di pratinjau Android, lalu unduh project Android Studio sesuai versi komputer laboratorium.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-5">
                <AndroidClinicSimulator
                  currentUser={currentUser}
                  appointments={appointments}
                  medicalRecords={medicalRecords}
                  onOpenSsoModal={() => setIsSsoModalOpen(true)}
                  onSignOut={handleSignOut}
                  onCreateAppointment={handleCreateAppointment}
                  onUpdateProfile={handleUpdateProfile}
                />
              </div>

              <div className="lg:col-span-7">
                <ClinicWorkspaceCompanion
                  appointments={appointments}
                  projectConfig={projectConfig}
                  onChangeStudioId={(studioId: AndroidStudioId) =>
                    setProjectConfig((prev) => ({ ...prev, studioId }))
                  }
                  onAdvanceQueueStatus={handleAdvanceQueueStatus}
                  onResetDemoData={handleResetDemoData}
                  onOpenProjectExplorer={() => setActiveSection('studio')}
                  onOpenSsoGuide={() => setActiveSection('sso-guide')}
                />
              </div>
            </div>
          </div>
        )}

        {activeSection === 'studio' && (
          <AndroidStudioProjectView
            config={projectConfig}
            onUpdateConfig={(updates) =>
              setProjectConfig((prev) => ({ ...prev, ...updates }))
            }
            onDownloadZip={handleDownloadProject}
            isDownloading={isDownloading}
          />
        )}

        {activeSection === 'sso-guide' && (
          <GoogleSsoGuideView config={projectConfig} />
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <span>Klinik Sehat · Solusi Aplikasi Klinik Android & SSO Google Sign-In</span>
          <span>Kompatibel dengan Android Studio Flamingo hingga Meerkat</span>
        </div>
      </footer>

      <GoogleSsoModal
        isOpen={isSsoModalOpen}
        accounts={accounts}
        onClose={() => setIsSsoModalOpen(false)}
        onSelectAccount={handleSelectSsoAccount}
        onCreateAccount={handleCreateSsoAccount}
      />

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 max-w-sm bg-slate-900 text-white text-xs font-medium px-4 py-3 rounded-xl shadow-lg border border-slate-800"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}
