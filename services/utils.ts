import { PunchRecord, PunchType } from '../types';

export const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString('pt-BR', {
    weekday: 'long',
    day: '2-digit',
    month: 'long',
  });
};

export const formatTime = (dateString: string) => {
  return new Date(dateString).toLocaleTimeString('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
  });
};

export const getPunchLabel = (type: PunchType) => {
  switch (type) {
    case PunchType.ENTRY: return 'Entrada';
    case PunchType.BREAK_START: return 'Início Intervalo';
    case PunchType.BREAK_END: return 'Fim Intervalo';
    case PunchType.EXIT: return 'Saída';
    default: return type;
  }
};

// Simulate a SHA-256 hash generation for the "Portaria 671" requirement
export const generateAuditHash = (data: string): string => {
  // In a real app, use crypto.subtle
  let hash = 0;
  if (data.length === 0) return hash.toString(16);
  for (let i = 0; i < data.length; i++) {
    const char = data.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash |= 0; // Convert to 32bit integer
  }
  return Math.abs(hash).toString(16).padStart(64, '0'); // Mocking a long hash
};

export const generateCSV = (punches: PunchRecord[]): string => {
  const headers = ['ID', 'Data', 'Hora', 'Tipo', 'Localização', 'Hash Autenticação'];
  const rows = punches.map(p => {
    const d = new Date(p.timestamp);
    return [
      p.userId,
      d.toLocaleDateString('pt-BR'),
      d.toLocaleTimeString('pt-BR'),
      getPunchLabel(p.type),
      `${p.location.latitude}, ${p.location.longitude}`,
      p.hash.substring(0, 10) + '...'
    ].join(',');
  });
  return [headers.join(','), ...rows].join('\n');
};

export const calculateMonthlyHours = (punches: PunchRecord[]): string => {
  // Simple calculation mock for demonstration
  // In a real app, this would pair Entry/Exit timestamps
  if (punches.length === 0) return "00:00";
  
  // Mocking ~8h per pair of entry/exit for demo visualization
  const entries = punches.filter(p => p.type === PunchType.ENTRY).length;
  const hours = entries * 8; 
  return `${hours}:00`;
};