
export interface UserSettings {
  nickname: string;
  checkinWindowStart: string; // "HH:mm"
  checkinWindowEnd: string; // "HH:mm"
  gracePeriodDays: number; // N days
  customMessage: string;
}

export interface EmergencyContact {
  id: string;
  name: string;
  email: string;
  phone: string;
}

export interface CheckinRecord {
  timestamp: number;
  dateStr: string;
}

export interface AlertLog {
  id: string;
  timestamp: number;
  contacts: string[];
  status: 'sent' | 'failed' | 'cancelled';
}

export enum AppState {
  SAFE = 'SAFE',
  WARNING = 'WARNING', // Missed check-in within the day
  DANGER = 'DANGER' // Exceeded grace period
}
