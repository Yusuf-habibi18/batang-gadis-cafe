/**
 * Validasi form reservasi & acara. Pesan error dalam bahasa Indonesia.
 * Murni: semua konteks (jam buka, waktu sekarang) dikirim sebagai argumen.
 */
import {
  DAY_NAMES,
  dayOfWeek,
  formatTime,
  parseISODate,
  reservationWindow,
  toMinutes,
  type DayHours,
  type SlotRules,
  type ZonedNow,
} from './hours.ts';
import type { EventData, ReservationData } from './whatsapp.ts';

export type Errors<T> = Partial<Record<keyof T, string>>;

export const LIMITS = {
  nama: { min: 2, max: 60 },
  catatan: { max: 300 },
  kebutuhan: { max: 500 },
  tamu: { min: 1, max: 500 },
} as const;

function validateDate(value: string, now: ZonedNow): string | undefined {
  if (!value) return 'Pilih tanggal kedatangan.';
  if (!parseISODate(value)) return 'Tanggal tidak valid. Pilih dari kalender, ya.';
  if (value < now.date) return 'Tanggal sudah lewat. Pilih hari ini atau setelahnya.';
  return undefined;
}

function validateName(value: string, label = 'nama kamu'): string | undefined {
  const v = value.trim();
  if (!v) return `Tulis ${label} dulu, ya.`;
  if (v.length < LIMITS.nama.min) return `Minimal ${LIMITS.nama.min} huruf.`;
  if (v.length > LIMITS.nama.max) return `Maksimal ${LIMITS.nama.max} karakter.`;
  return undefined;
}

export interface ReservationContext {
  hours: DayHours[];
  rules: SlotRules;
  now: ZonedNow;
  partySizes: string[];
  purposes: string[];
}

export function validateReservation(d: ReservationData, ctx: ReservationContext): Errors<ReservationData> {
  const e: Errors<ReservationData> = {};

  const nama = validateName(d.nama);
  if (nama) e.nama = nama;

  const tanggal = validateDate(d.tanggal, ctx.now);
  if (tanggal) e.tanggal = tanggal;

  if (!d.jam) {
    e.jam = 'Pilih jam kedatangan.';
  } else if (!/^\d{2}:\d{2}$/.test(d.jam)) {
    e.jam = 'Jam tidak valid.';
  } else if (!tanggal) {
    const day = dayOfWeek(d.tanggal);
    const win = reservationWindow(ctx.hours, day, ctx.rules);
    const t = toMinutes(d.jam);
    if (!win) {
      e.jam = `Kami tutup di hari ${DAY_NAMES[day]}.`;
    } else if (t < win.first || t > win.last) {
      e.jam = `Untuk hari ${DAY_NAMES[day]}, reservasi bisa pukul ${formatTime(win.first)} sampai ${formatTime(win.last)}.`;
    } else if (d.tanggal === ctx.now.date && t < ctx.now.minutes + ctx.rules.minLeadMinutes) {
      e.jam = `Jam ini sudah terlalu dekat. Pilih paling cepat ${ctx.rules.minLeadMinutes} menit dari sekarang.`;
    }
  }

  if (!d.jumlah) e.jumlah = 'Pilih jumlah orang.';
  else if (!ctx.partySizes.includes(d.jumlah)) e.jumlah = 'Pilih salah satu jumlah orang.';

  if (!d.untuk) e.untuk = 'Pilih keperluan kunjunganmu.';
  else if (!ctx.purposes.includes(d.untuk)) e.untuk = 'Pilih salah satu keperluan.';

  if ((d.catatan ?? '').length > LIMITS.catatan.max) e.catatan = `Catatan maksimal ${LIMITS.catatan.max} karakter.`;

  return e;
}

export function validateEvent(d: EventData, ctx: { now: ZonedNow; types: string[] }): Errors<EventData> {
  const e: Errors<EventData> = {};
  if (!d.jenis) e.jenis = 'Pilih jenis acara.';
  else if (!ctx.types.includes(d.jenis)) e.jenis = 'Pilih salah satu jenis acara.';

  const tamu = d.tamu.trim();
  if (!tamu) e.tamu = 'Isi perkiraan jumlah tamu.';
  else if (!/^\d+$/.test(tamu)) e.tamu = 'Tulis jumlah tamu dalam angka.';
  else if (Number(tamu) < LIMITS.tamu.min || Number(tamu) > LIMITS.tamu.max)
    e.tamu = `Jumlah tamu antara ${LIMITS.tamu.min} sampai ${LIMITS.tamu.max} orang.`;

  const tanggal = validateDate(d.tanggal, ctx.now);
  if (tanggal) e.tanggal = tanggal === 'Pilih tanggal kedatangan.' ? 'Pilih tanggal acara.' : tanggal;

  const nama = validateName(d.nama, 'nama atau organisasi');
  if (nama) e.nama = nama;

  if ((d.kebutuhan ?? '').length > LIMITS.kebutuhan.max)
    e.kebutuhan = `Maksimal ${LIMITS.kebutuhan.max} karakter.`;
  return e;
}
