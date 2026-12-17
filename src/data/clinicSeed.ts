import {
  Appointment,
  ClinicDoctor,
  GoogleAccountProfile,
  MedicalRecord,
  PoliName,
} from '../types/clinic';

export const CLINIC_HERO_IMAGE = '/src/assets/images/clinic_hero_lobby_1797471687452.jpg';

export const POLI_LIST: {
  name: PoliName;
  prefix: string;
  hours: string;
  description: string;
}[] = [
  {
    name: 'Poli Umum',
    prefix: 'A',
    hours: '08:00 - 20:00 WIB',
    description: 'Pemeriksaan kesehatan umum, surat sehat, dan konsultasi penyakit dalam ringan.',
  },
  {
    name: 'Poli Gigi',
    prefix: 'B',
    hours: '09:00 - 17:00 WIB',
    description: 'Perawatan gigi, tambal gigi, pembersihan karang gigi, dan ekstraksi.',
  },
  {
    name: 'Poli Anak',
    prefix: 'C',
    hours: '08:30 - 16:00 WIB',
    description: 'Pemantauan tumbuh kembang, imunisasi dasar, dan konsultasi kesehatan anak.',
  },
  {
    name: 'Poli KIA',
    prefix: 'D',
    hours: '08:00 - 15:00 WIB',
    description: 'Kesehatan Ibu & Anak, pemeriksaan kehamilan ANC, dan konsultasi KB.',
  },
];

export const CLINIC_DOCTORS: ClinicDoctor[] = [
  {
    id: 'doc-rina',
    name: 'dr. Rina Wijaya',
    specialty: 'Dokter Umum',
    poli: 'Poli Umum',
    schedule: 'Senin - Sabtu · 08:00 - 14:00 WIB',
    room: 'Ruang Periksa 01',
    avatarUrl: '/src/assets/images/doctor_rina_avatar_1797471687371.jpg',
    initials: 'RW',
    sipNumber: 'SIP.440/1029/DINKES/2025',
    availableSlots: ['08:30', '09:15', '10:00', '11:00', '13:00'],
  },
  {
    id: 'doc-budi',
    name: 'drg. Reza Ardiansyah',
    specialty: 'Dokter Gigi Umum',
    poli: 'Poli Gigi',
    schedule: 'Senin - Jumat · 09:00 - 17:00 WIB',
    room: 'Ruang Dental 02',
    avatarUrl: '/src/assets/images/doctor_budi_avatar_1797471688000.jpg',
    initials: 'RA',
    sipNumber: 'SIP.440/2184/PDGI/2025',
    availableSlots: ['09:30', '10:30', '13:30', '14:30', '15:30'],
  },
  {
    id: 'doc-sari',
    name: 'dr. Sari Kusuma, Sp.A',
    specialty: 'Spesialis Anak',
    poli: 'Poli Anak',
    schedule: 'Selasa - Sabtu · 08:30 - 15:00 WIB',
    room: 'Ruang Pediatri 03',
    avatarUrl: '/src/assets/images/doctor_sari_avatar_1797471687849.jpg',
    initials: 'SK',
    sipNumber: 'SIP.440/3341/IDAI/2025',
    availableSlots: ['09:00', '10:15', '11:30', '13:15', '14:15'],
  },
  {
    id: 'doc-hendra',
    name: 'dr. Hendra Pratama, Sp.OG',
    specialty: 'Kesehatan Ibu & Anak',
    poli: 'Poli KIA',
    schedule: 'Senin - Kamis · 08:00 - 14:30 WIB',
    room: 'Ruang KIA 04',
    initials: 'HP',
    sipNumber: 'SIP.440/4012/POGI/2025',
    availableSlots: ['08:30', '09:45', '11:00', '13:00'],
  },
];

export const PRESET_GOOGLE_ACCOUNTS: GoogleAccountProfile[] = [
  {
    id: 'sso-aldo',
    name: 'Aldo Firmansyah',
    email: 'aldofirmansyah842@gmail.com',
    avatarColor: '#0F766E',
    initials: 'AF',
    medicalRecordNumber: 'RM-2026-0148',
    nik: '3273011405020004',
    bloodType: 'O',
    allergies: 'Tidak ada riwayat alergi obat',
    phone: '0812-3456-7890',
    isGoogleVerified: true,
  },
  {
    id: 'sso-nadia',
    name: 'Nadia Putri Lestari',
    email: 'nadia.lestari@kampus.ac.id',
    avatarColor: '#1D4ED8',
    initials: 'NP',
    medicalRecordNumber: 'RM-2026-0219',
    nik: '3174055209010002',
    bloodType: 'A',
    allergies: 'Alergi golongan Penisilin (Amoxicillin)',
    phone: '0857-9910-2241',
    isGoogleVerified: true,
  },
];

export const INITIAL_APPOINTMENTS: Appointment[] = [
  {
    id: 'apt-101',
    queueCode: 'A-001',
    patientName: 'Bambang Sutrisno',
    patientEmail: 'bambang.s@gmail.com',
    medicalRecordNumber: 'RM-2025-0882',
    poli: 'Poli Umum',
    doctorId: 'doc-rina',
    doctorName: 'dr. Rina Wijaya',
    date: 'Hari Ini',
    timeSlot: '08:30',
    complaint: 'Demam ringan sejak 2 hari dan batuk kering',
    paymentMethod: 'BPJS Kesehatan',
    status: 'Diperiksa',
    createdAt: '08:05 WIB',
  },
  {
    id: 'apt-102',
    queueCode: 'B-001',
    patientName: 'Siti Rahmawati',
    patientEmail: 'siti.rahma@gmail.com',
    medicalRecordNumber: 'RM-2025-0914',
    poli: 'Poli Gigi',
    doctorId: 'doc-budi',
    doctorName: 'drg. Reza Ardiansyah',
    date: 'Hari Ini',
    timeSlot: '09:30',
    complaint: 'Kontrol tambalan gigi geraham kanan bawah',
    paymentMethod: 'Umum',
    status: 'Menunggu',
    createdAt: '08:42 WIB',
  },
  {
    id: 'apt-103',
    queueCode: 'A-002',
    patientName: 'Aldo Firmansyah',
    patientEmail: 'aldofirmansyah842@gmail.com',
    medicalRecordNumber: 'RM-2026-0148',
    poli: 'Poli Umum',
    doctorId: 'doc-rina',
    doctorName: 'dr. Rina Wijaya',
    date: 'Hari Ini',
    timeSlot: '10:00',
    complaint: 'Pemeriksaan tekanan darah berkala & surat sehat kampus',
    paymentMethod: 'Umum',
    status: 'Menunggu',
    createdAt: '09:12 WIB',
  },
];

export const INITIAL_MEDICAL_RECORDS: MedicalRecord[] = [
  {
    id: 'rec-901',
    visitDate: '04 Des 2026',
    poli: 'Poli Umum',
    doctorName: 'dr. Rina Wijaya',
    diagnosis: 'Infeksi Saluran Pernapasan Akut (ISPA) Ringan',
    icd10: 'J06.9',
    bloodPressure: '118/76 mmHg',
    temperature: '37.4 °C',
    heartRate: '82 bpm',
    weight: '64 kg',
    doctorNotes: 'Perbanyak konsumsi air hangat dan istirahat cukup 3 hari. Hindari minuman dingin.',
    prescriptions: [
      {
        medicine: 'Paracetamol 500 mg',
        dosage: '3 x 1 tablet sesudah makan',
        notes: 'Bila demam atau nyeri kepala',
      },
      {
        medicine: 'Acetylcysteine 200 mg',
        dosage: '3 x 1 kapsul sesudah makan',
        notes: 'Untuk mengencerkan dahak',
      },
      {
        medicine: 'Vitamin C 500 mg',
        dosage: '1 x 1 tablet pagi hari',
        notes: 'Penunjang daya tahan tubuh',
      },
    ],
  },
  {
    id: 'rec-902',
    visitDate: '19 Okt 2026',
    poli: 'Poli Gigi',
    doctorName: 'drg. Reza Ardiansyah',
    diagnosis: 'Karies Dentis & Scaling Periodontal',
    icd10: 'K02.1',
    bloodPressure: '120/78 mmHg',
    temperature: '36.6 °C',
    heartRate: '76 bpm',
    weight: '64 kg',
    doctorNotes: 'Pembersihan karang gigi rahang atas & bawah selesai. Kontrol ulang 6 bulan lagi.',
    prescriptions: [
      {
        medicine: 'Chlorhexidine Gluconate 0.12% Obat Kumur',
        dosage: '2 x 10 ml setelah sikat gigi',
        notes: 'Gunakan selama 5 hari, jangan ditelan',
      },
    ],
  },
];
