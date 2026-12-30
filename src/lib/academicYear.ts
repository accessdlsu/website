export function getCurrentAcademicYear(now: Date = new Date()): string {
  const year = now.getFullYear();
  const month = now.getMonth() + 1; // 1–12
  // DLSU academic year starts around September
  const startYear = month >= 9 ? year : year - 1;
  return `${startYear}-${startYear + 1}`;
}

export function isValidAcademicYear(value: string): boolean {
  return /^\d{4}-\d{4}$/.test(value.trim());
}

export function isPastAcademicYear(ay: string, currentAy: string = getCurrentAcademicYear()): boolean {
  const a = ay.trim();
  if (!isValidAcademicYear(a)) return false;
  return a < currentAy;
}
