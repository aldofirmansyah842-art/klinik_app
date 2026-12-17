export type PoliName = 'Poli Umum' | 'Poli Gigi' | 'Poli Anak' | 'Poli KIA';

export type QueueStatus = 'Menunggu' | 'Diperiksa' | 'Farmasi' | 'Selesai';

export type PaymentMethod = 'Umum' | 'BPJS Kesehatan';

export interface ClinicDoctor {
  id: string;
  name: string;
  specialty: string;
  poli: PoliName;
  schedule: string;
  room: string;
  avatarUrl?: string;
  initials: string;
  sipNumber: string;
  availableSlots: string[];
}

export interface GoogleAccountProfile {
  id: string;
  name: string;
  email: string;
  avatarColor: string;
  initials: string;
  medicalRecordNumber: string;
  nik: string;
  bloodType: 'A' | 'B' | 'AB' | 'O' | '-';
  allergies: string;
  phone: string;
  isGoogleVerified: boolean;
}

export interface Appointment {
  id: string;
  queueCode: string;
  patientName: string;
  patientEmail: string;
  medicalRecordNumber: string;
  poli: PoliName;
  doctorId: string;
  doctorName: string;
  date: string;
  timeSlot: string;
  complaint: string;
  paymentMethod: PaymentMethod;
  status: QueueStatus;
  createdAt: string;
}

export interface PrescriptionItem {
  medicine: string;
  dosage: string;
  notes: string;
}

export interface MedicalRecord {
  id: string;
  visitDate: string;
  poli: PoliName;
  doctorName: string;
  diagnosis: string;
  icd10: string;
  bloodPressure: string;
  temperature: string;
  heartRate: string;
  weight: string;
  doctorNotes: string;
  prescriptions: PrescriptionItem[];
}

export type AndroidStudioId =
  | 'flamingo'
  | 'giraffe'
  | 'hedgehog'
  | 'iguana'
  | 'jellyfish'
  | 'koala'
  | 'ladybug'
  | 'meerkat';

export type AndroidUiFramework = 'compose' | 'xml';

export interface AndroidStudioVersionSpec {
  id: AndroidStudioId;
  codename: string;
  versionNumber: string;
  releaseYear: string;
  agpVersion: string;
  gradleVersion: string;
  kotlinVersion: string;
  jdkVersion: '17' | '21';
  compileSdk: number;
  targetSdk: number;
  minSdk: number;
  usesVersionCatalog: boolean;
  usesComposePlugin: boolean;
  composeBom: string;
  composeCompilerExt: string;
  authMode: 'credential-manager' | 'legacy-google-signin';
  authLibraryNote: string;
  labTip: string;
}

export interface AndroidProjectConfig {
  studioId: AndroidStudioId;
  framework: AndroidUiFramework;
  appName: string;
  packageName: string;
  webClientId: string;
}

export interface GeneratedProjectFile {
  path: string;
  language: 'kotlin' | 'xml' | 'toml' | 'gradle' | 'properties' | 'markdown';
  description: string;
  content: string;
}
