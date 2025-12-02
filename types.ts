export enum UserRole {
  EMPLOYEE = 'EMPLOYEE',
  MANAGER = 'MANAGER',
  ADMIN = 'ADMIN'
}

export enum PunchType {
  ENTRY = 'ENTRY',
  BREAK_START = 'BREAK_START',
  BREAK_END = 'BREAK_END',
  EXIT = 'EXIT'
}

export interface GeoLocationData {
  latitude: number;
  longitude: number;
  accuracy: number;
}

export interface PunchRecord {
  id: string;
  userId: string;
  timestamp: string; // ISO string
  type: PunchType;
  location: GeoLocationData;
  photoUrl?: string; // Base64 or URL
  hash: string; // Simulated SHA-256 for auditing
  synced: boolean;
}

export interface User {
  id: string;
  name: string;
  role: UserRole;
  avatarUrl: string;
  position: string;
}

export interface AnalysisResult {
  status: 'compliant' | 'warning' | 'violation';
  message: string;
  details: string[];
}
