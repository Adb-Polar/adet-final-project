export function toDateInputValue(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function toTimeInputValue(date: Date = new Date()): string {
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  return `${hours}:${minutes}`;
}

export function parseSessionDateTime(
  sessionDate: string,
  sessionTime?: string,
): Date {
  if (sessionTime) {
    return new Date(`${sessionDate}T${sessionTime}`);
  }

  const [year, month, day] = sessionDate.split("-").map(Number);
  return new Date(year, month - 1, day);
}

export function formatSessionDate(date: Date): string {
  return date.toLocaleDateString();
}

export function formatSessionTime(time: Date): string {
  return time.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

export function isSessionInPast(
  sessionDate: string,
  sessionTime?: string,
  now: Date = new Date(),
): boolean {
  return parseSessionDateTime(sessionDate, sessionTime) < now;
}
