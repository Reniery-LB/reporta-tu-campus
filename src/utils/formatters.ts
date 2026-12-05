import type { Report, User } from '../types';

const MONTHS_SHORT = [
  'ene',
  'feb',
  'mar',
  'abr',
  'may',
  'jun',
  'jul',
  'ago',
  'sep',
  'oct',
  'nov',
  'dic',
] as const;

const MONTHS_FULL = [
  'enero',
  'febrero',
  'marzo',
  'abril',
  'mayo',
  'junio',
  'julio',
  'agosto',
  'septiembre',
  'octubre',
  'noviembre',
  'diciembre',
] as const;

function padTwo(value: number): string {
  return value < 10 ? `0${value}` : String(value);
}

export function formatShortDate(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) {
    return 'Fecha N/D';
  }
  return `${padTwo(date.getDate())} ${MONTHS_SHORT[date.getMonth()]}`;
}

export function formatFullDateTime(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) {
    return 'Fecha no disponible';
  }
  const day = padTwo(date.getDate());
  const month = MONTHS_FULL[date.getMonth()];
  const year = date.getFullYear();
  const hours = padTwo(date.getHours());
  const minutes = padTwo(date.getMinutes());
  return `${day} de ${month} de ${year} · ${hours}:${minutes}`;
}

export function formatReportFolio(reportId: string): string {
  const clean = reportId.trim();
  if (!clean) {
    return '#REP';
  }
  if (/^\d+$/.test(clean)) {
    return `#REP-${clean}`;
  }
  return `#REP-${clean.slice(0, 6).toUpperCase()}`;
}

export function isReportAuthor(report: Report, user: User | null): boolean {
  if (!user || !report.userId) {
    return false;
  }
  return String(report.userId) === String(user.id);
}

export function matchesUserInstitution(report: Report, user: User | null): boolean {
  if (!user?.institutionId || !report.institutionId) {
    return true;
  }
  return String(report.institutionId) === String(user.institutionId);
}
