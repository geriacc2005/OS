
export enum DocType {
  Factura = 'Factura',
  Planilla = 'Planilla',
  Informe = 'Informe'
}

export enum AppointmentStatus {
  Scheduled = 'Programado',
  Present = 'Presente',
  Absent = 'Ausente',
  Cancelled = 'Cancelado'
}

export interface Therapy {
  id: string;
  name: string;
  day: string;
  time: string;
}

export interface Patient {
  id: string;
  firstName: string;
  lastName: string;
  dni: string;
  dob: string;
  phone: string;
  hasCud: boolean;
  cudExpiry?: string;
  diagnosis: string;
  therapies: Therapy[];
  insuranceId: string;
  photoUrl?: string;
}

export interface HealthInsurance {
  id: string;
  name: string;
  phone: string;
  email: string;
  hasValorSur: boolean;
  customAmount?: number;
  logoUrl?: string;
}

export interface Document {
  id: string;
  patientId: string;
  title: string;
  type: DocType;
  uploadDate: string;
  fileData?: string;
  fileName?: string;
  isPaid?: boolean; // New: track if invoice is paid
  amount?: number;  // New: monetary value for financial tracking
}

export interface Appointment {
  id: string;
  patientId: string;
  date: string;
  time: string;
  therapyName: string;
  status: AppointmentStatus;
  reminderSent?: boolean;
}

export interface AuthCredentials {
  username: string;
  passwordHash: string;
  biometricId?: string;
  biometricEnabled?: boolean; // New: toggle biometric use in settings
}

export interface AppSettings {
  reminderLeadTimeHours: number;
  autoSendReminders: boolean;
}

export interface AppData {
  patients: Patient[];
  insurances: HealthInsurance[];
  documents: Document[];
  appointments: Appointment[];
  settings: AppSettings;
  auth?: AuthCredentials;
  lastBackupDate?: string; // New: track last export
  valorSurVigente?: number; // New: global financial reference
}
