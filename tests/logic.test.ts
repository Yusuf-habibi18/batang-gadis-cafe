import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  describeStatus,
  formatDateID,
  getOpenStatus,
  nowInZone,
  reservationSlots,
  summarizeHours,
  type DayHours,
} from '../src/lib/hours.ts';
import { buildEventMessage, buildReservationMessage, waUrl } from '../src/lib/whatsapp.ts';
import { cocok, indeks, kataKunci } from '../src/lib/cari.ts';
import { validateEvent, validateReservation } from '../src/lib/validation.ts';

const business = JSON.parse(readFileSync(new URL('../src/data/business.json', import.meta.url), 'utf8'));
const hours: DayHours[] = business.hours;
const rules = business.reservation;
const OFFSET = business.utcOffsetMinutes;

// 2026-12-10 adalah hari Kamis.
const at = (iso: string) => nowInZone(OFFSET, new Date(iso));

test('waktu Jakarta dihitung dari UTC+7, bukan zona waktu perangkat', () => {
  const n = at('2026-12-10T16:30:00Z'); // 23.30 WIB Kamis
  assert.equal(n.day, 4);
  assert.equal(n.minutes, 23 * 60 + 30);
  assert.equal(n.date, '2026-12-10');
  const m = at('2026-12-10T17:30:00Z'); // 00.30 WIB Jumat
  assert.equal(m.date, '2026-12-11');
  assert.equal(m.day, 5);
});

test('status buka/tutup mengikuti jam Jumat & Sabtu', () => {
  // Kamis 22.30 → tutup, buka besok 10.00
  let s = getOpenStatus(hours, at('2026-12-10T15:30:00Z'));
  assert.equal(s.open, false);
  assert.deepEqual(describeStatus(s), { label: 'Tutup', detail: 'buka besok pukul 10.00' });
  // Jumat 22.30 → masih buka, tutup 30 menit lagi
  s = getOpenStatus(hours, at('2026-12-11T15:30:00Z'));
  assert.equal(s.open, true);
  assert.deepEqual(describeStatus(s), { label: 'Buka sekarang', detail: 'tutup 30 menit lagi' });
  // Sabtu 12.00 → buka sampai 23.00
  s = getOpenStatus(hours, at('2026-12-12T05:00:00Z'));
  assert.deepEqual(describeStatus(s), { label: 'Buka sekarang', detail: 'sampai 23.00' });
  // Minggu 08.00 → tutup, buka hari ini
  s = getOpenStatus(hours, at('2026-12-13T01:00:00Z'));
  assert.deepEqual(describeStatus(s), { label: 'Tutup', detail: 'buka hari ini pukul 10.00' });
  // tepat 22.00 Senin → tutup
  s = getOpenStatus(hours, at('2026-12-14T15:00:00Z'));
  assert.equal(s.open, false);
});

test('ringkasan jam buka', () => {
  assert.equal(summarizeHours(hours), 'Setiap hari 10.00 sampai 22.00 · Jumat & Sabtu sampai 23.00');
});

test('slot reservasi: batas 1 jam sebelum tutup, Jumat/Sabtu sampai 22.00', () => {
  const now = at('2026-12-10T01:00:00Z'); // Kamis 08.00
  const thu = reservationSlots(hours, '2026-12-10', rules, now);
  assert.equal(thu[0], '10:00');
  assert.equal(thu.at(-1), '21:00');
  const sat = reservationSlots(hours, '2026-12-12', rules, now);
  assert.equal(sat.at(-1), '22:00');
  assert.deepEqual(reservationSlots(hours, '2026-12-09', rules, now), [], 'tanggal lewat');
  // Hari ini 19.10 → slot paling awal 19.40 dibulatkan ke slot 20.00
  const evening = at('2026-12-10T12:10:00Z');
  assert.equal(reservationSlots(hours, '2026-12-10', rules, evening)[0], '20:00');
});

const ctx = (iso: string) => ({
  hours,
  rules,
  now: at(iso),
  partySizes: rules.partySizes,
  purposes: rules.purposes,
});
const valid = { nama: 'Rina', tanggal: '2026-12-12', jam: '19:00', jumlah: '4', untuk: 'Makan', catatan: '' };

test('validasi reservasi: data benar lolos', () => {
  assert.deepEqual(validateReservation(valid, ctx('2026-12-10T03:00:00Z')), {});
});

test('validasi reservasi: wajib diisi', () => {
  const e = validateReservation(
    { nama: '', tanggal: '', jam: '', jumlah: '', untuk: '', catatan: '' },
    ctx('2026-12-10T03:00:00Z'),
  );
  assert.deepEqual(Object.keys(e).sort(), ['jam', 'jumlah', 'nama', 'tanggal', 'untuk']);
});

test('validasi reservasi: tanggal lewat & jam di luar jam buka', () => {
  const c = ctx('2026-12-10T03:00:00Z');
  assert.match(validateReservation({ ...valid, tanggal: '2026-12-09' }, c).tanggal!, /sudah lewat/);
  assert.match(validateReservation({ ...valid, tanggal: '2026-02-30' }, c).tanggal!, /tidak valid/);
  // Kamis 21.30 ditolak, Jumat 22.00 diterima, Jumat 22.30 ditolak
  assert.match(validateReservation({ ...valid, tanggal: '2026-12-10', jam: '21:30' }, c).jam!, /10\.00 sampai 21\.00/);
  assert.equal(validateReservation({ ...valid, tanggal: '2026-12-11', jam: '22:00' }, c).jam, undefined);
  assert.match(validateReservation({ ...valid, tanggal: '2026-12-11', jam: '22:30' }, c).jam!, /Jumat.*10\.00 sampai 22\.00/);
  assert.match(validateReservation({ ...valid, tanggal: '2026-12-12', jam: '09:30' }, c).jam!, /Sabtu/);
  // Hari ini, jam sudah lewat
  assert.match(validateReservation({ ...valid, tanggal: '2026-12-10', jam: '10:00' }, c).jam!, /terlalu dekat/);
});

test('validasi reservasi: pilihan di luar daftar & catatan terlalu panjang', () => {
  const c = ctx('2026-12-10T03:00:00Z');
  const e = validateReservation({ ...valid, jumlah: '3', untuk: 'Rapat', catatan: 'x'.repeat(301) }, c);
  assert.ok(e.jumlah && e.untuk && e.catatan);
});

test('format pesan reservasi WhatsApp sesuai brief', () => {
  const msg = buildReservationMessage({ ...valid, catatan: '  Dekat jendela   kalau bisa ' });
  assert.equal(
    msg,
    [
      'Halo Batang Gadis, saya mau reservasi:',
      '',
      'Nama: Rina',
      'Tanggal: Sabtu, 12 Desember 2026',
      'Jam: 19.00',
      'Jumlah: 4 orang',
      'Untuk: Makan',
      'Catatan: Dekat jendela kalau bisa',
      '',
      'Dikirim dari website Batang Gadis.',
    ].join('\n'),
  );
  assert.ok(!buildReservationMessage(valid).includes('Catatan'), 'catatan kosong dihilangkan');
  assert.match(buildReservationMessage({ ...valid, jumlah: '8+' }), /Jumlah: 8\+ orang/);
});

test('URL WhatsApp ter-encode dengan benar', () => {
  const url = waUrl('6285353889465', 'Halo & salam\nNama: A+B');
  assert.equal(url, 'https://wa.me/6285353889465?text=Halo%20%26%20salam%0ANama%3A%20A%2BB');
  assert.equal(waUrl('6285353889465'), 'https://wa.me/6285353889465');
});

test('form acara: validasi & pesan', () => {
  const now = at('2026-12-10T03:00:00Z');
  const types = ['Kumpul keluarga', 'Gathering kantor'];
  const ok = { jenis: 'Gathering kantor', tamu: '25', tanggal: '2026-12-20', nama: 'PT Maju', kebutuhan: '' };
  assert.deepEqual(validateEvent(ok, { now, types }), {});
  const bad = validateEvent({ jenis: '', tamu: 'dua puluh', tanggal: '2026-12-01', nama: '', kebutuhan: '' }, { now, types });
  assert.deepEqual(Object.keys(bad).sort(), ['jenis', 'nama', 'tamu', 'tanggal']);
  const msg = buildEventMessage(ok);
  assert.match(msg, /Jenis acara: Gathering kantor/);
  assert.match(msg, /Tanggal: Minggu, 20 Desember 2026/);
  assert.ok(msg.endsWith('Dikirim dari website Batang Gadis.'));
});

test('format tanggal Indonesia', () => {
  assert.equal(formatDateID('2026-02-01'), 'Minggu, 1 Februari 2026');
});

test('data menu: jumlah entri sesuai audit dan tidak ada ID ganda', () => {
  const menu = JSON.parse(readFileSync(new URL('../src/data/menu.json', import.meta.url), 'utf8'));
  const items = menu.categories.flatMap((c: any) => c.sections.flatMap((s: any) => s.items));
  assert.equal(items.filter((i: any) => i.price !== null).length, 177);
  assert.equal(items.filter((i: any) => i.price === null).length, 6);
  assert.equal(items.filter((i: any) => i.needsConfirmation).length, 8);
  assert.equal(new Set(items.map((i: any) => i.id)).size, items.length);
  const paket = items.filter((i: any) => i.contents);
  assert.equal(paket.length, 10);
  assert.equal(paket.reduce((n: number, p: any) => n + p.contents.length, 0), 99);
});

test('pencarian menu: tanda baca, spasi, singkatan, dan urutan kata tidak berpengaruh', () => {
  const ada = (teks: string[], ketikan: string) => cocok(indeks(...teks), kataKunci(ketikan));
  for (const k of ['tuk-tuk', 'tuktuk', 'TUK TUK', 'sambal tuk', 'tuk sambal']) assert.ok(ada(['Sambal Tuk-tuk', 'Lauk dan gulai'], k), k);
  assert.ok(ada(['Nasi Goreng Kampung'], 'nasgor'));
  assert.ok(ada(['Café Latte'], 'cafe'));
  assert.ok(ada(['Apa saja'], '  '));
  assert.ok(!ada(['Sambal Tuk-tuk'], 'rendang'));
});
