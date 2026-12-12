/**
 * Penyusun pesan WhatsApp. Murni, supaya format pesan bisa diuji.
 * Website tidak menyimpan isi form: pesan dirakit di perangkat pengunjung
 * lalu dibuka di WhatsApp untuk dikirim sendiri oleh pengunjung.
 */
import { formatDateID } from './hours.ts';

export const SIGNATURE = 'Dikirim dari website Batang Gadis.';

export function waUrl(number: string, text?: string): string {
  const base = `https://wa.me/${number}`;
  return text ? `${base}?text=${encodeURIComponent(text)}` : base;
}

const clean = (s: string) => s.replace(/\s+/g, ' ').trim();
const cleanMultiline = (s: string) =>
  s
    .split(/\r?\n/)
    .map((l) => l.replace(/[ \t]+/g, ' ').trim())
    .filter(Boolean)
    .join('\n');

export interface ReservationData {
  nama: string;
  tanggal: string; // YYYY-MM-DD
  jam: string; // HH:MM
  jumlah: string; // "2" | "4" | "6" | "8+"
  untuk: string;
  catatan?: string;
}

export function buildReservationMessage(d: ReservationData): string {
  const lines = [
    'Halo Batang Gadis, saya mau reservasi:',
    '',
    `Nama: ${clean(d.nama)}`,
    `Tanggal: ${formatDateID(d.tanggal)}`,
    `Jam: ${d.jam.replace(':', '.')}`,
    `Jumlah: ${d.jumlah} orang`,
    `Untuk: ${d.untuk}`,
  ];
  const catatan = d.catatan ? cleanMultiline(d.catatan) : '';
  if (catatan) lines.push(`Catatan: ${catatan}`);
  lines.push('', SIGNATURE);
  return lines.join('\n');
}

export interface EventData {
  jenis: string;
  tamu: string;
  tanggal: string;
  nama: string;
  kebutuhan?: string;
}

export function buildEventMessage(d: EventData): string {
  const lines = [
    'Halo Batang Gadis, saya mau tanya untuk acara:',
    '',
    `Jenis acara: ${d.jenis}`,
    `Perkiraan tamu: ${clean(d.tamu)} orang`,
    `Tanggal: ${formatDateID(d.tanggal)}`,
    `Nama/organisasi: ${clean(d.nama)}`,
  ];
  const kebutuhan = d.kebutuhan ? cleanMultiline(d.kebutuhan) : '';
  if (kebutuhan) lines.push(`Kebutuhan tambahan: ${kebutuhan}`);
  lines.push('', 'Mohon info ketersediaan tempat dan harganya.', '', SIGNATURE);
  return lines.join('\n');
}
