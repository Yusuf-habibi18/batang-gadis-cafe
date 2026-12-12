/**
 * Data bisnis terverifikasi + turunan (link, alamat, jam).
 * Semua halaman membaca dari sini supaya NAP (nama, alamat, telepon) selalu konsisten.
 */
import raw from '../data/business.json';
import { WEEK_ORDER, DAY_NAMES, formatTime, toMinutes, summarizeHours, type DayHours } from './hours.ts';
import { waUrl } from './whatsapp.ts';

export const business = raw;
export const hours: DayHours[] = raw.hours;

const a = raw.address;
export const addressLines = [a.street, `${a.village}, ${a.district}`, `${a.city}, ${a.region} ${a.postalCode}`];
export const fullAddress = `${a.street}, ${a.village}, ${a.district}, ${a.city}, ${a.region} ${a.postalCode}`;

export const telHref = `tel:${raw.phone.e164}`;
export const waHref = (text?: string) => waUrl(raw.phone.whatsapp, text);

const mapsQuery = encodeURIComponent(`${raw.name}, ${fullAddress}`);
export const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${mapsQuery}`;
export const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${mapsQuery}`;
export const mapsEmbedUrl = `https://www.google.com/maps?q=${mapsQuery}&hl=id&z=16&output=embed`;

export const hoursSummary = summarizeHours(hours);

export const hoursTable = WEEK_ORDER.map((day) => {
  const h = hours.find((x) => x.day === day);
  return {
    day,
    name: DAY_NAMES[day],
    text: h ? `${formatTime(toMinutes(h.open))} sampai ${formatTime(toMinutes(h.close))}` : 'Tutup',
  };
});

export const serviceFeeNote = `Harga belum termasuk service fee ${raw.serviceFeePercent}%.`;

/** Pesan pembuka WhatsApp yang sering dipakai */
export const waMessages = {
  general: 'Halo Batang Gadis, saya mau tanya-tanya dulu.',
  kerja: 'Halo Batang Gadis, saya mau tanya: apakah ada WiFi dan colokan listrik kalau mau kerja di sana? Jam berapa biasanya lebih sepi?',
  karaoke: 'Halo Batang Gadis, saya mau tanya soal karaoke: ruangan, kapasitas, dan harganya.',
  acara: 'Halo Batang Gadis, saya mau tanya soal tempat untuk acara.',
  pesan: (hidangan: string) => `Halo Batang Gadis, saya mau pesan ${hidangan}. Apakah tersedia hari ini?`,
  harga: (hidangan: string) => `Halo Batang Gadis, saya mau tanya harga ${hidangan} saat ini.`,
  nongki: 'Halo Batang Gadis, saya mau tanya: hari ini masih ada tempat buat nongki?',
};
