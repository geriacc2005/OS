
import { AppData, Patient, HealthInsurance, Document, Appointment, AuthCredentials } from './types';

const STORAGE_KEY = 'tea_manager_db';

export const getInitialData = (): AppData => {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored) {
    try {
      const parsed = JSON.parse(stored);
      if (!parsed.settings) {
        parsed.settings = { reminderLeadTimeHours: 24, autoSendReminders: true };
      }
      return parsed;
    } catch (e) {
      console.error("Failed to parse stored data", e);
    }
  }
  return {
    patients: [],
    insurances: [
      { id: '1', name: 'OSDE', phone: '0800-111-2222', email: 'osde@example.com', hasValorSur: true }
    ],
    documents: [],
    appointments: [],
    settings: {
      reminderLeadTimeHours: 24,
      autoSendReminders: true
    },
    valorSurVigente: 0
  };
};

export const saveData = (data: AppData) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
};

export const exportData = (data: AppData): string => {
  const backupDate = new Date().toISOString();
  const dataWithDate = { ...data, lastBackupDate: backupDate };
  
  const blob = new Blob([JSON.stringify(dataWithDate, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `tea_manager_backup_${backupDate.split('T')[0]}.json`;
  link.click();
  URL.revokeObjectURL(url);
  
  return backupDate;
};

export const importData = async (file: File): Promise<AppData | null> => {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target?.result as string);
        resolve(data);
      } catch (err) {
        console.error("Import error", err);
        resolve(null);
      }
    };
    reader.readAsText(file);
  });
};
