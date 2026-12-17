import React, { useMemo, useState } from 'react';
import {
  CalendarCheck,
  ChevronRight,
  ClipboardList,
  FileText,
  Home,
  LogOut,
  ShieldCheck,
  Stethoscope,
  User,
  Wifi,
} from 'lucide-react';
import { CLINIC_DOCTORS, CLINIC_HERO_IMAGE, POLI_LIST } from '../data/clinicSeed';
import {
  Appointment,
  ClinicDoctor,
  GoogleAccountProfile,
  MedicalRecord,
  PaymentMethod,
  PoliName,
} from '../types/clinic';

type MobileTab = 'home' | 'queue' | 'records' | 'profile';

interface AndroidClinicSimulatorProps {
  currentUser: GoogleAccountProfile | null;
  appointments: Appointment[];
  medicalRecords: MedicalRecord[];
  onOpenSsoModal: () => void;
  onSignOut: () => void;
  onCreateAppointment: (data: {
    doctor: ClinicDoctor;
    date: string;
    timeSlot: string;
    complaint: string;
    paymentMethod: PaymentMethod;
  }) => void;
  onUpdateProfile: (updates: Partial<GoogleAccountProfile>) => void;
}

export function AndroidClinicSimulator({
  currentUser,
  appointments,
  medicalRecords,
  onOpenSsoModal,
  onSignOut,
  onCreateAppointment,
  onUpdateProfile,
}: AndroidClinicSimulatorProps) {
  const [activeTab, setActiveTab] = useState<MobileTab>('home');
  const [selectedPoliFilter, setSelectedPoliFilter] = useState<'Semua' | PoliName>('Semua');
  const [bookingDoctor, setBookingDoctor] = useState<ClinicDoctor | null>(null);
  const [bookingDate, setBookingDate] = useState('Hari Ini');
  const [bookingSlot, setBookingSlot] = useState('');
  const [bookingComplaint, setBookingComplaint] = useState('');
  const [bookingPayment, setBookingPayment] = useState<PaymentMethod>('Umum');
  const [expandedRecordId, setExpandedRecordId] = useState<string | null>(
    medicalRecords[0]?.id ?? null
  );
  const [editingProfile, setEditingProfile] = useState(false);
  const [nikInput, setNikInput] = useState(currentUser?.nik ?? '');
  const [allergyInput, setAllergyInput] = useState(currentUser?.allergies ?? '');
  const [bloodTypeInput, setBloodTypeInput] = useState<GoogleAccountProfile['bloodType']>(
    currentUser?.bloodType ?? 'O'
  );

  const filteredDoctors = useMemo(() => {
    if (selectedPoliFilter === 'Semua') return CLINIC_DOCTORS;
    return CLINIC_DOCTORS.filter((d) => d.poli === selectedPoliFilter);
  }, [selectedPoliFilter]);

  const userAppointments = useMemo(() => {
    if (!currentUser) return [];
    return appointments.filter(
      (a) =>
        a.patientEmail.toLowerCase() === currentUser.email.toLowerCase() ||
        a.medicalRecordNumber === currentUser.medicalRecordNumber
    );
  }, [appointments, currentUser]);

  const openBookingSheet = (doctor: ClinicDoctor) => {
    setBookingDoctor(doctor);
    setBookingDate('Hari Ini');
    setBookingSlot(doctor.availableSlots[0]);
    setBookingComplaint('');
    setBookingPayment('Umum');
  };

  const handleConfirmBooking = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookingDoctor) return;
    onCreateAppointment({
      doctor: bookingDoctor,
      date: bookingDate,
      timeSlot: bookingSlot || bookingDoctor.availableSlots[0],
      complaint: bookingComplaint.trim() || 'Konsultasi kesehatan dengan dokter',
      paymentMethod: bookingPayment,
    });
    setBookingDoctor(null);
    setActiveTab('queue');
  };

  const getStatusBadgeClass = (status: Appointment['status']) => {
    switch (status) {
      case 'Diperiksa':
        return 'bg-teal-50 text-teal-800 border border-teal-200';
      case 'Farmasi':
        return 'bg-amber-50 text-amber-800 border border-amber-200';
      case 'Selesai':
        return 'bg-slate-100 text-slate-700 border border-slate-200';
      default:
        return 'bg-sky-50 text-sky-800 border border-sky-200';
    }
  };

  return (
    <div className="w-full max-w-[404px] mx-auto bg-slate-900 rounded-[2.5rem] p-2.5 shadow-xl border border-slate-800">
      {/* Android Viewport Frame */}
      <div className="bg-slate-50 rounded-[2rem] overflow-hidden flex flex-col h-[690px] relative border border-slate-200">
        {/* Android Status Bar */}
        <div className="bg-teal-800 text-white px-5 pt-2.5 pb-2 flex items-center justify-between text-[11px] font-medium shrink-0">
          <span className="tabular-nums">09:41</span>
          <div className="w-20 h-4 bg-slate-950/35 rounded-full" aria-hidden="true" />
          <div className="flex items-center gap-1.5">
            <Wifi className="w-3.5 h-3.5" />
            <span className="tabular-nums">100%</span>
          </div>
        </div>

        {/* Unauthenticated: Google Sign-In SSO Screen */}
        {!currentUser ? (
          <div className="flex-1 flex flex-col justify-between p-6 bg-white overflow-y-auto clean-scroll">
            <div>
              <div className="rounded-2xl overflow-hidden border border-slate-200 mb-5 aspect-video bg-teal-50">
                <img
                  src={CLINIC_HERO_IMAGE}
                  alt="Interior Lobi Klinik Sehat"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>

              <p className="text-xs font-semibold text-teal-700 mb-1">
                Android Material 3 · SSO Ready
              </p>
              <h2 className="text-2xl font-bold text-slate-900 font-display leading-tight">
                Klinik Sehat Digital
              </h2>
              <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                Daftar antrean poli, pantau nomor panggilan secara langsung, dan akses resep digital dalam satu aplikasi Android.
              </p>
            </div>

            <div className="space-y-3 pt-4">
              <button
                type="button"
                onClick={onOpenSsoModal}
                className="w-full min-h-[48px] px-4 py-3 bg-white border border-slate-300 rounded-xl flex items-center justify-center gap-3 text-sm font-semibold text-slate-800 hover:bg-slate-50 active:scale-[0.98] transition-all shadow-xs"
              >
                <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#4285F4"
                    d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                  />
                </svg>
                <span>Masuk dengan Google (SSO)</span>
              </button>

              <p className="text-[11px] text-center text-slate-500 leading-relaxed">
                Akun Google Anda otomatis terhubung dengan Nomor Rekam Medis elektronik klinik.
              </p>
            </div>
          </div>
        ) : (
          <>
            {/* Mobile Top App Bar */}
            <div className="bg-white border-b border-slate-200 px-4 py-3 flex items-center justify-between shrink-0">
              <div className="min-w-0">
                <div className="text-sm font-bold text-slate-900 truncate font-display">
                  Klinik Sehat
                </div>
                <div className="text-[11px] text-slate-500 tabular-nums truncate">
                  {currentUser.name} · {currentUser.medicalRecordNumber}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('profile')}
                className="w-9 h-9 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0"
                style={{ backgroundColor: currentUser.avatarColor }}
                title="Profil Akun SSO"
              >
                {currentUser.initials}
              </button>
            </div>

            {/* Scrollable Body Content */}
            <div className="flex-1 overflow-y-auto clean-scroll p-4 space-y-4">
              {activeTab === 'home' && (
                <>
                  {/* Clinic Hero Card */}
                  <div className="relative rounded-2xl overflow-hidden border border-slate-200 h-36 bg-teal-900">
                    <img
                      src={CLINIC_HERO_IMAGE}
                      alt="Lobi Klinik Sehat"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-900/40 to-transparent p-4 flex flex-col justify-end">
                      <p className="text-[11px] text-teal-200 font-medium">
                        Buka Hari Ini · 08:00 - 20:00 WIB
                      </p>
                      <h3 className="text-base font-bold text-white font-display">
                        Layanan Poli & Konsultasi Dokter
                      </h3>
                    </div>
                  </div>

                  {/* Poli Filter Chips */}
                  <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                    {(['Semua', ...POLI_LIST.map((p) => p.name)] as const).map((poli) => {
                      const active = selectedPoliFilter === poli;
                      return (
                        <button
                          key={poli}
                          type="button"
                          onClick={() => setSelectedPoliFilter(poli)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors min-h-[36px] ${
                            active
                              ? 'bg-teal-700 text-white'
                              : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                          }`}
                        >
                          {poli}
                        </button>
                      );
                    })}
                  </div>

                  {/* Doctors List */}
                  <div className="space-y-3">
                    {filteredDoctors.map((doc) => (
                      <div
                        key={doc.id}
                        className="bg-white rounded-2xl border border-slate-200 p-3.5 space-y-3"
                      >
                        <div className="flex items-start gap-3">
                          {doc.avatarUrl ? (
                            <img
                              src={doc.avatarUrl}
                              alt={doc.name}
                              referrerPolicy="no-referrer"
                              className="w-12 h-12 rounded-xl object-cover shrink-0 border border-slate-100"
                            />
                          ) : (
                            <div className="w-12 h-12 rounded-xl bg-teal-50 text-teal-800 flex items-center justify-center font-bold text-sm shrink-0 border border-teal-100">
                              {doc.initials}
                            </div>
                          )}
                          <div className="min-w-0 flex-1">
                            <p className="text-[11px] font-semibold text-teal-700">
                              {doc.poli} · {doc.room}
                            </p>
                            <h4 className="text-sm font-bold text-slate-900 truncate">
                              {doc.name}
                            </h4>
                            <p className="text-xs text-slate-500 mt-0.5">
                              {doc.schedule}
                            </p>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => openBookingSheet(doc)}
                          className="w-full min-h-[42px] px-3 py-2 bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold rounded-xl flex items-center justify-center gap-1.5 transition-colors"
                        >
                          <CalendarCheck className="w-4 h-4" />
                          <span>Daftar Antrean Poli</span>
                        </button>
                      </div>
                    ))}
                  </div>
                </>
              )}

              {activeTab === 'queue' && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-bold text-slate-900 font-display">
                      Antrean Saya
                    </h3>
                    <button
                      type="button"
                      onClick={() => setActiveTab('home')}
                      className="text-xs font-semibold text-teal-700 hover:underline"
                    >
                      + Daftar Baru
                    </button>
                  </div>

                  {userAppointments.length === 0 ? (
                    <div className="bg-white rounded-2xl border border-slate-200 p-6 text-center space-y-3">
                      <ClipboardList className="w-8 h-8 text-slate-400 mx-auto" />
                      <div>
                        <p className="text-sm font-semibold text-slate-900">
                          Belum ada antrean aktif
                        </p>
                        <p className="text-xs text-slate-500 mt-1">
                          Pilih dokter di tab Beranda untuk mengambil nomor antrean poli.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setActiveTab('home')}
                        className="px-4 py-2.5 bg-teal-700 text-white text-xs font-semibold rounded-xl"
                      >
                        Pilih Poli & Dokter
                      </button>
                    </div>
                  ) : (
                    userAppointments.map((apt) => (
                      <div
                        key={apt.id}
                        className="bg-white rounded-2xl border border-slate-200 p-4 space-y-2.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-lg font-bold text-teal-800 font-mono tabular-nums">
                            {apt.queueCode}
                          </span>
                          <span
                            className={`px-2.5 py-1 rounded-md text-[11px] font-semibold ${getStatusBadgeClass(
                              apt.status
                            )}`}
                          >
                            {apt.status}
                          </span>
                        </div>
                        <div>
                          <div className="text-sm font-bold text-slate-900">
                            {apt.poli} · {apt.doctorName}
                          </div>
                          <div className="text-xs text-slate-500 tabular-nums mt-0.5">
                            {apt.date} · Jam {apt.timeSlot} WIB · {apt.paymentMethod}
                          </div>
                        </div>
                        <p className="text-xs text-slate-700 bg-slate-50 rounded-lg p-2.5 border border-slate-100">
                          Keluhan: {apt.complaint}
                        </p>
                      </div>
                    ))
                  )}
                </div>
              )}

              {activeTab === 'records' && (
                <div className="space-y-3">
                  <div>
                    <h3 className="text-base font-bold text-slate-900 font-display">
                      Rekam Medis & Resep Digital
                    </h3>
                    <p className="text-xs text-slate-500">
                      No. RM {currentUser.medicalRecordNumber}
                    </p>
                  </div>

                  {medicalRecords.map((rec) => {
                    const expanded = expandedRecordId === rec.id;
                    return (
                      <div
                        key={rec.id}
                        className="bg-white rounded-2xl border border-slate-200 overflow-hidden"
                      >
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedRecordId(expanded ? null : rec.id)
                          }
                          className="w-full p-4 text-left flex items-center justify-between gap-3 hover:bg-slate-50 transition-colors"
                        >
                          <div className="min-w-0">
                            <p className="text-[11px] font-semibold text-teal-700">
                              {rec.visitDate} · {rec.poli}
                            </p>
                            <h4 className="text-sm font-bold text-slate-900 truncate mt-0.5">
                              {rec.diagnosis}
                            </h4>
                            <p className="text-xs text-slate-500 mt-0.5">
                              {rec.doctorName} · ICD-10 {rec.icd10}
                            </p>
                          </div>
                          <ChevronRight
                            className={`w-4 h-4 text-slate-400 shrink-0 transition-transform ${
                              expanded ? 'rotate-90' : ''
                            }`}
                          />
                        </button>

                        {expanded && (
                          <div className="px-4 pb-4 pt-2 border-t border-slate-100 space-y-3 text-xs">
                            <div className="grid grid-cols-2 gap-2 bg-slate-50 p-2.5 rounded-xl border border-slate-100 tabular-nums">
                              <div>
                                <span className="text-slate-500">Tensi:</span>{' '}
                                <span className="font-semibold text-slate-900">
                                  {rec.bloodPressure}
                                </span>
                              </div>
                              <div>
                                <span className="text-slate-500">Suhu:</span>{' '}
                                <span className="font-semibold text-slate-900">
                                  {rec.temperature}
                                </span>
                              </div>
                              <div>
                                <span className="text-slate-500">Nadi:</span>{' '}
                                <span className="font-semibold text-slate-900">
                                  {rec.heartRate}
                                </span>
                              </div>
                              <div>
                                <span className="text-slate-500">Berat:</span>{' '}
                                <span className="font-semibold text-slate-900">
                                  {rec.weight}
                                </span>
                              </div>
                            </div>

                            <div>
                              <p className="font-semibold text-slate-800 mb-1">
                                Catatan Dokter
                              </p>
                              <p className="text-slate-600 leading-relaxed">
                                {rec.doctorNotes}
                              </p>
                            </div>

                            <div>
                              <p className="font-semibold text-slate-800 mb-1.5">
                                Resep Obat Digital
                              </p>
                              <div className="space-y-1.5">
                                {rec.prescriptions.map((item, idx) => (
                                  <div
                                    key={idx}
                                    className="p-2 rounded-lg bg-teal-50/60 border border-teal-100"
                                  >
                                    <div className="font-semibold text-slate-900">
                                      {item.medicine}
                                    </div>
                                    <div className="text-teal-800">
                                      {item.dosage} · {item.notes}
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              {activeTab === 'profile' && (
                <div className="space-y-3">
                  <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
                    <div className="flex items-center gap-3">
                      <div
                        className="w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-base shrink-0"
                        style={{ backgroundColor: currentUser.avatarColor }}
                      >
                        {currentUser.initials}
                      </div>
                      <div className="min-w-0">
                        <h3 className="text-sm font-bold text-slate-900 truncate">
                          {currentUser.name}
                        </h3>
                        <p className="text-xs text-slate-500 truncate">
                          {currentUser.email}
                        </p>
                        <div className="flex items-center gap-1 text-[11px] font-semibold text-teal-700 mt-0.5">
                          <ShieldCheck className="w-3.5 h-3.5" />
                          <span>Google Sign-In SSO Terhubung</span>
                        </div>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-slate-100 space-y-2 text-xs">
                      <div className="flex justify-between">
                        <span className="text-slate-500">No. Rekam Medis</span>
                        <span className="font-mono font-semibold text-slate-900 tabular-nums">
                          {currentUser.medicalRecordNumber}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">NIK</span>
                        <span className="font-mono text-slate-900 tabular-nums">
                          {currentUser.nik}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Golongan Darah</span>
                        <span className="font-semibold text-slate-900">
                          {currentUser.bloodType}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-500 block">Catatan Alergi</span>
                        <span className="text-slate-900">{currentUser.allergies}</span>
                      </div>
                    </div>

                    {!editingProfile ? (
                      <button
                        type="button"
                        onClick={() => {
                          setNikInput(currentUser.nik);
                          setAllergyInput(currentUser.allergies);
                          setBloodTypeInput(currentUser.bloodType);
                          setEditingProfile(true);
                        }}
                        className="w-full min-h-[40px] px-3 py-2 text-xs font-semibold text-teal-700 bg-teal-50 hover:bg-teal-100 rounded-xl transition-colors"
                      >
                        Lengkapi Data Pasien
                      </button>
                    ) : (
                      <div className="space-y-2.5 pt-2 border-t border-slate-100">
                        <input
                          type="text"
                          value={nikInput}
                          onChange={(e) => setNikInput(e.target.value)}
                          placeholder="NIK 16 digit"
                          className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg"
                        />
                        <select
                          value={bloodTypeInput}
                          onChange={(e) =>
                            setBloodTypeInput(
                              e.target.value as GoogleAccountProfile['bloodType']
                            )
                          }
                          className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg bg-white"
                        >
                          <option value="A">Golongan Darah A</option>
                          <option value="B">Golongan Darah B</option>
                          <option value="AB">Golongan Darah AB</option>
                          <option value="O">Golongan Darah O</option>
                          <option value="-">Belum Diketahui</option>
                        </select>
                        <input
                          type="text"
                          value={allergyInput}
                          onChange={(e) => setAllergyInput(e.target.value)}
                          placeholder="Riwayat alergi obat/makanan"
                          className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg"
                        />
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => setEditingProfile(false)}
                            className="flex-1 py-2 text-xs font-medium text-slate-600 bg-slate-100 rounded-lg"
                          >
                            Batal
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              onUpdateProfile({
                                nik: nikInput,
                                bloodType: bloodTypeInput,
                                allergies: allergyInput,
                              });
                              setEditingProfile(false);
                            }}
                            className="flex-1 py-2 text-xs font-semibold text-white bg-teal-700 rounded-lg"
                          >
                            Simpan
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={onOpenSsoModal}
                    className="w-full min-h-[44px] px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 hover:bg-slate-50 transition-colors"
                  >
                    Ganti Akun Google (SSO)
                  </button>

                  <button
                    type="button"
                    onClick={onSignOut}
                    className="w-full min-h-[44px] px-4 py-2.5 bg-white border border-rose-200 rounded-xl text-xs font-semibold text-rose-700 hover:bg-rose-50 flex items-center justify-center gap-2 transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Keluar</span>
                  </button>
                </div>
              )}
            </div>

            {/* Mobile Material 3 Bottom Navigation Bar */}
            <nav
              aria-label="Navigasi aplikasi mobile"
              className="bg-white border-t border-slate-200 grid grid-cols-4 h-16 shrink-0"
            >
              {(
                [
                  { id: 'home', label: 'Beranda', icon: Home },
                  { id: 'queue', label: 'Antrean', icon: Stethoscope },
                  { id: 'records', label: 'Rekam', icon: FileText },
                  { id: 'profile', label: 'Profil', icon: User },
                ] as const
              ).map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex flex-col items-center justify-center gap-1 text-[10px] font-medium transition-colors min-h-[44px] ${
                      active ? 'text-teal-700' : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </nav>

            {/* Bottom Sheet Booking Modal inside Phone Frame */}
            {bookingDoctor && (
              <div className="absolute inset-0 z-30 bg-slate-900/50 flex flex-col justify-end">
                <form
                  onSubmit={handleConfirmBooking}
                  className="bg-white rounded-t-3xl p-5 space-y-3.5 border-t border-slate-200 max-h-[85%] overflow-y-auto clean-scroll"
                >
                  <div className="w-10 h-1 bg-slate-300 rounded-full mx-auto" />
                  <div>
                    <p className="text-[11px] font-semibold text-teal-700">
                      {bookingDoctor.poli} · {bookingDoctor.room}
                    </p>
                    <h4 className="text-base font-bold text-slate-900">
                      {bookingDoctor.name}
                    </h4>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1.5">
                      Tanggal Kunjungan
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      {['Hari Ini', 'Besok'].map((d) => (
                        <button
                          key={d}
                          type="button"
                          onClick={() => setBookingDate(d)}
                          className={`py-2 text-xs font-medium rounded-lg border ${
                            bookingDate === d
                              ? 'bg-teal-700 text-white border-teal-700'
                              : 'bg-white text-slate-700 border-slate-200'
                          }`}
                        >
                          {d}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1.5">
                      Pilih Jam Praktik (WIB)
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                      {bookingDoctor.availableSlots.map((slot) => (
                        <button
                          key={slot}
                          type="button"
                          onClick={() => setBookingSlot(slot)}
                          className={`px-3 py-1.5 text-xs font-mono tabular-nums rounded-lg border ${
                            bookingSlot === slot
                              ? 'bg-teal-700 text-white border-teal-700'
                              : 'bg-white text-slate-700 border-slate-200'
                          }`}
                        >
                          {slot}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1.5">
                      Penjamin / Pembayaran
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      {(['Umum', 'BPJS Kesehatan'] as const).map((pay) => (
                        <button
                          key={pay}
                          type="button"
                          onClick={() => setBookingPayment(pay)}
                          className={`py-2 text-xs font-medium rounded-lg border ${
                            bookingPayment === pay
                              ? 'bg-teal-700 text-white border-teal-700'
                              : 'bg-white text-slate-700 border-slate-200'
                          }`}
                        >
                          {pay}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1.5">
                      Keluhan Utama
                    </label>
                    <textarea
                      rows={2}
                      value={bookingComplaint}
                      onChange={(e) => setBookingComplaint(e.target.value)}
                      placeholder="Contoh: Demam, pusing, atau kontrol rutin..."
                      className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:border-teal-700"
                    />
                  </div>

                  <div className="flex gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setBookingDoctor(null)}
                      className="flex-1 min-h-[44px] py-2.5 text-xs font-semibold text-slate-700 bg-slate-100 rounded-xl"
                    >
                      Batal
                    </button>
                    <button
                      type="submit"
                      className="flex-1 min-h-[44px] py-2.5 text-xs font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-xl"
                    >
                      Ambil Nomor Antrean
                    </button>
                  </div>
                </form>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
