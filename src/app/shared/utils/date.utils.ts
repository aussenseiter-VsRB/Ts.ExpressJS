export function nowIso(): string {
  return new Date().toISOString();
}

export function toIso(date: Date | string): string {
  return new Date(date).toISOString();
}

export function addDays(date: Date, days: number): Date {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}
