/**
 * Logika jam buka & tanggal. Murni (tanpa import JSON / DOM) supaya bisa
 * dipakai di server, di browser, dan di unit test (`node --test`).
 */

export interface DayHours {
  /** 0 = Minggu … 6 = Sabtu */
  day: number;
  open: string; // "HH:MM"
  close: string; // "HH:MM"
}

export interface ZonedNow {
  day: number;
  minutes: number;
  /** YYYY-MM-DD di zona waktu restoran */
  date: string;
}

export type OpenStatus =
  | { open: true; closesAt: number; minutesLeft: number }
  | { open: false; opensAt: number; opensDay: number; daysAhead: number };

export const DAY_NAMES = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'] as const;
export const MONTH_NAMES = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
] as const;

/** Urutan tampilan tabel jam: Senin → Minggu */
export const WEEK_ORDER = [1, 2, 3, 4, 5, 6, 0] as const;

const pad = (n: number) => String(n).padStart(2, '0');

export function toMinutes(hhmm: string): number {
  const m = /^(\d{1,2}):(\d{2})$/.exec(hhmm);
  if (!m) throw new Error(`Format jam tidak valid: ${hhmm}`);
  return Number(m[1]) * 60 + Number(m[2]);
}

/** 1320 -> "22.00" (penulisan jam bahasa Indonesia) */
export function formatTime(minutes: number): string {
  return `${pad(Math.floor(minutes / 60))}.${pad(minutes % 60)}`;
}

/** 1320 -> "22:00" (nilai untuk atribut form) */
export function toHHMM(minutes: number): string {
  return `${pad(Math.floor(minutes / 60))}:${pad(minutes % 60)}`;
}

/** Waktu sekarang di zona restoran. Jakarta tidak memakai DST, jadi offset tetap. */
export function nowInZone(offsetMinutes: number, at: Date = new Date()): ZonedNow {
  const t = new Date(at.getTime() + offsetMinutes * 60_000);
  return {
    day: t.getUTCDay(),
    minutes: t.getUTCHours() * 60 + t.getUTCMinutes(),
    date: `${t.getUTCFullYear()}-${pad(t.getUTCMonth() + 1)}-${pad(t.getUTCDate())}`,
  };
}

export function hoursFor(hours: DayHours[], day: number): DayHours | undefined {
  return hours.find((h) => h.day === day);
}

export function getOpenStatus(hours: DayHours[], now: ZonedNow): OpenStatus {
  const today = hoursFor(hours, now.day);
  if (today) {
    const open = toMinutes(today.open);
    const close = toMinutes(today.close);
    if (now.minutes >= open && now.minutes < close) {
      return { open: true, closesAt: close, minutesLeft: close - now.minutes };
    }
    if (now.minutes < open) {
      return { open: false, opensAt: open, opensDay: now.day, daysAhead: 0 };
    }
  }
  for (let i = 1; i <= 7; i++) {
    const day = (now.day + i) % 7;
    const h = hoursFor(hours, day);
    if (h) return { open: false, opensAt: toMinutes(h.open), opensDay: day, daysAhead: i };
  }
  return { open: false, opensAt: 0, opensDay: now.day, daysAhead: 7 };
}

export function describeStatus(status: OpenStatus): { label: string; detail: string } {
  if (status.open) {
    if (status.minutesLeft <= 60) {
      return { label: 'Buka sekarang', detail: `tutup ${status.minutesLeft} menit lagi` };
    }
    return { label: 'Buka sekarang', detail: `sampai ${formatTime(status.closesAt)}` };
  }
  const when =
    status.daysAhead === 0 ? 'hari ini' : status.daysAhead === 1 ? 'besok' : DAY_NAMES[status.opensDay];
  return { label: 'Tutup', detail: `buka ${when} pukul ${formatTime(status.opensAt)}` };
}

/** Validasi & parse "YYYY-MM-DD". Mengembalikan null bila tanggal tidak ada di kalender. */
export function parseISODate(iso: string): { y: number; m: number; d: number } | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!match) return null;
  const y = Number(match[1]);
  const m = Number(match[2]);
  const d = Number(match[3]);
  const dt = new Date(Date.UTC(y, m - 1, d));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== m - 1 || dt.getUTCDate() !== d) return null;
  return { y, m, d };
}

export function dayOfWeek(iso: string): number {
  const p = parseISODate(iso);
  if (!p) throw new Error(`Tanggal tidak valid: ${iso}`);
  return new Date(Date.UTC(p.y, p.m - 1, p.d)).getUTCDay();
}

/** "2026-12-12" -> "Sabtu, 12 Desember 2026" */
export function formatDateID(iso: string): string {
  const p = parseISODate(iso);
  if (!p) return iso;
  return `${DAY_NAMES[dayOfWeek(iso)]}, ${p.d} ${MONTH_NAMES[p.m - 1]} ${p.y}`;
}

export interface SlotRules {
  slotIntervalMinutes: number;
  lastSlotBeforeCloseMinutes: number;
  minLeadMinutes: number;
}

/** Rentang jam reservasi (menit) untuk hari tertentu, atau null bila tutup. */
export function reservationWindow(hours: DayHours[], day: number, rules: SlotRules) {
  const h = hoursFor(hours, day);
  if (!h) return null;
  return { first: toMinutes(h.open), last: toMinutes(h.close) - rules.lastSlotBeforeCloseMinutes };
}

/** Daftar slot "HH:MM" yang masih bisa dipilih untuk tanggal tersebut. */
export function reservationSlots(
  hours: DayHours[],
  dateISO: string,
  rules: SlotRules,
  now: ZonedNow,
): string[] {
  if (!parseISODate(dateISO) || dateISO < now.date) return [];
  const win = reservationWindow(hours, dayOfWeek(dateISO), rules);
  if (!win) return [];
  const earliest = dateISO === now.date ? now.minutes + rules.minLeadMinutes : -1;
  const slots: string[] = [];
  for (let t = win.first; t <= win.last; t += rules.slotIntervalMinutes) {
    if (t >= earliest) slots.push(toHHMM(t));
  }
  return slots;
}

/** Ringkasan jam buka, mis. "Setiap hari 10.00 sampai 22.00 · Jumat & Sabtu sampai 23.00" */
export function summarizeHours(hours: DayHours[]): string {
  const key = (h: DayHours) => `${h.open}-${h.close}`;
  const counts = new Map<string, number>();
  for (const h of hours) counts.set(key(h), (counts.get(key(h)) ?? 0) + 1);
  const [mainKey] = [...counts.entries()].sort((a, b) => b[1] - a[1])[0];
  const main = hours.find((h) => key(h) === mainKey)!;
  const base = `${hours.length === 7 ? 'Setiap hari' : 'Buka'} ${formatTime(toMinutes(main.open))} sampai ${formatTime(toMinutes(main.close))}`;
  const exceptions = WEEK_ORDER.map((d) => hoursFor(hours, d)).filter(
    (h): h is DayHours => !!h && key(h) !== mainKey,
  );
  if (!exceptions.length) return base;
  const sameOpen = exceptions.every((h) => h.open === main.open && h.close === exceptions[0].close);
  const names = exceptions.map((h) => DAY_NAMES[h.day]);
  const joined = names.length > 1 ? `${names.slice(0, -1).join(', ')} & ${names.at(-1)}` : names[0];
  if (sameOpen) return `${base} · ${joined} sampai ${formatTime(toMinutes(exceptions[0].close))}`;
  return `${base} · ${exceptions
    .map((h) => `${DAY_NAMES[h.day]} ${formatTime(toMinutes(h.open))} sampai ${formatTime(toMinutes(h.close))}`)
    .join(' · ')}`;
}
