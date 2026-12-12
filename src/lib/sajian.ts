/**
 * Hidangan di panggung menu. Nama & harga selalu diambil dari menu.json;
 * di sini hanya narasi singkat dan identitas visualnya.
 * Syarat masuk panggung: punya potongan foto di src/assets/photos/menu/.
 */
import { formatPrice, getItem, getMenu, getSection } from './menu';

/** Bahan melayang: [gambar, kiri %, atas %, lebar px, putaran °, kedalaman 0–1, kabur px] */
export type Bahan = [string, number, number, number, number, number, number];

interface Raw {
  id: string;
  /** Item menu.json sumber harga. */
  item: string;
  foto: string;
  judul: [string, string];
  jenis: string;
  teks: string;
  /** Bagian menu.json yang ditampilkan di lembar detail. */
  bagian: string;
  bagianJudul: string;
  alt: string;
  tema: { bg: string; ink: string; soft: string; acc: string };
  /** Lebar hidangan terhadap kotak panggung (%). */
  lebar: number;
  uap?: boolean;
  bahan: Bahan[];
}

const raw: Raw[] = [
  {
    id: 'holat', item: 'holat-gurame', foto: 'holat', judul: ['Holat', ''], jenis: 'Warisan Tapanuli Selatan',
    teks: 'Hidangan berkuah gurih khas Tapanuli Selatan. Pilih gurame, ikan mas, nila, atau daging.',
    bagian: 'holat', bagianJudul: 'Pilihan holat', alt: 'Holat dalam mangkuk keramik gelap (ilustrasi)',
    tema: { bg: '#d3a65b', ink: '#302922', soft: '#463624', acc: '#78141a' }, lebar: 100, uap: true,
    bahan: [['b-limau', 90, 10, 92, -14, 0.9, 0], ['b-daun', -4, 10, 78, -30, 0.5, 0], ['b-bawang-1', 2, 82, 62, 20, 0.8, 0], ['b-cabai-iris', 92, 80, 58, 12, 0.6, 0]],
  },
  {
    id: 'daun-ubi-tumbuk', item: 'daun-ubi-tumbuk', foto: 'daun-ubi-tumbuk', judul: ['Daun Ubi', 'Tumbuk'], jenis: 'Masakan rumahan',
    teks: 'Daun singkong muda yang ditumbuk halus lalu dimasak berkuah — hidangan rumahan yang akrab di meja Mandailing.',
    bagian: 'lauk-dan-gulai', bagianJudul: 'Lauk dan gulai lainnya', alt: 'Daun ubi tumbuk dalam mangkuk keramik krem (ilustrasi)',
    tema: { bg: '#454f31', ink: '#f5efe5', soft: '#e4dcc6', acc: '#e0bd78' }, lebar: 98,
    bahan: [['svg:ranting', 0, 16, 120, -28, 0.4, 0], ['svg:ranting', 86, 66, 120, 140, 0.8, 0], ['b-cabai-iris', 93, 14, 66, 18, 0.9, 0], ['b-daun', 4, 88, 64, 60, 0.7, 0]],
  },
  {
    id: 'ikan-sale-balado', item: 'ikan-sale-balado', foto: 'ikan-sale-balado', judul: ['Ikan Sale', 'Balado'], jenis: 'Ikan asap',
    teks: 'Ikan asap yang dimasak dengan sambal balado — aroma asap bertemu pedasnya cabai.',
    bagian: 'ikan-dan-sayur', bagianJudul: 'Ikan dan sayur lainnya', alt: 'Ikan sale berbalut cabai merah di piring krem (ilustrasi)',
    tema: { bg: '#7a1b20', ink: '#f5efe5', soft: '#efd9c4', acc: '#e9c98f' }, lebar: 112, uap: true,
    bahan: [['b-cabai', 6, 6, 74, 10, 0.9, 0], ['b-limau', 96, 84, 84, 24, 0.8, 0], ['b-bawang-2', 94, 8, 60, -18, 0.5, 0], ['b-cabai', -2, 86, 52, 120, 0.5, 0]],
  },
  {
    id: 'sambal-tuk-tuk', item: 'sambal-tuk-tuk', foto: 'sambal-tuk-tuk', judul: ['Sambal', 'Tuk-tuk'], jenis: 'Sambal tumbuk',
    teks: 'Sambal tumbuk khas Tapanuli, teman untuk semua lauk di meja.',
    bagian: 'pilihan-sambal', bagianJudul: 'Pilihan sambal lainnya', alt: 'Sambal tuk-tuk di cobek batu (ilustrasi)',
    tema: { bg: '#e8d5b5', ink: '#302922', soft: '#54483b', acc: '#8e2025' }, lebar: 94,
    bahan: [['b-cabai', 92, 12, 88, -30, 0.9, 0], ['b-bawang-1', -4, 6, 70, 8, 0.6, 0], ['b-bawang-2', 94, 78, 72, 14, 0.8, 0], ['b-cabai-iris', 4, 90, 54, -20, 0.5, 0]],
  },
  {
    id: 'kopi-mandailing', item: 'kopi-mandailing', foto: 'kopi-mandailing', judul: ['Kopi', 'Mandailing'], jenis: 'Kopi Sian Huta',
    teks: 'Satu dari delapan pilihan Kopi Sian Huta kami, bersama Sipirok, Lintong, Sidikalang, sampai Aceh Gayo.',
    bagian: 'kopi-sian-huta', bagianJudul: 'Kopi Sian Huta lainnya', alt: 'Secangkir kopi hitam di cangkir keramik (ilustrasi)',
    tema: { bg: '#98492a', ink: '#fbf7f0', soft: '#fbe9d6', acc: '#ffdfa8' }, lebar: 66, uap: true,
    bahan: [['svg:biji', 2, 12, 58, -24, 0.9, 0], ['svg:biji', 90, 8, 42, 40, 0.5, 0], ['svg:biji', 96, 66, 66, 12, 0.8, 0], ['svg:biji', -2, 80, 38, 70, 0.4, 0]],
  },
  {
    id: 'kopi-susu-medan', item: 'kopi-susu-medan', foto: 'kopi-susu-medan', judul: ['Kopi Susu', 'Medan'], jenis: 'Kopi Sian Huta',
    teks: 'Kopi susu Medan dari deretan Kopi Sian Huta — untuk siang yang santai dan sore yang produktif.',
    bagian: 'kopi-sian-huta', bagianJudul: 'Kopi Sian Huta lainnya', alt: 'Segelas kopi susu dengan es (ilustrasi)',
    tema: { bg: '#3b2b21', ink: '#f5efe5', soft: '#e8d5b5', acc: '#e0b877' }, lebar: 40,
    bahan: [['svg:biji', 10, 8, 50, 30, 0.6, 0], ['svg:biji', 88, 14, 66, -20, 0.9, 0], ['svg:biji', 84, 82, 44, 64, 0.5, 0], ['svg:biji', 6, 72, 70, -48, 0.8, 0]],
  },
];

const menu = getMenu();
/** Kelompok panggung memakai "highlights" menu.json (Khas Mandailing, Kopi). */
const groups = menu.highlights.map((h) => ({ id: h.id, label: h.label, items: h.items }));

export const sajian = raw.map((r) => {
  const item = getItem(r.item);
  const section = getSection(r.bagian);
  const prices = section.items.flatMap((i) => (i.price === null ? [] : [i.price]));
  const isGroup = r.id === 'holat'; // satu kartu untuk keempat pilihan holat
  const group = groups.find((g) => g.items.includes(r.item)) ?? groups.find((g) => menu.highlights.find((h) => h.id === g.id)!.category === item.categoryId)!;
  return {
    ...r,
    nama: isGroup ? section.name : item.name,
    harga: isGroup ? formatPrice(Math.min(...prices)) : formatPrice(item.price),
    hargaAwalan: isGroup ? 'Mulai' : '',
    perluKonfirmasi: !isGroup && !!item.needsConfirmation,
    kategori: item.categoryName,
    kategoriId: item.categoryId,
    kelompok: group.id,
    lainnya: section.items.filter((i) => isGroup || i.id !== r.item),
  };
});
export type Sajian = (typeof sajian)[number];

/** Hanya kelompok yang benar-benar punya hidangan di panggung. */
export const kelompok = groups
  .map((g) => ({ id: g.id, label: g.label, jumlah: sajian.filter((s) => s.kelompok === g.id).length }))
  .filter((g) => g.jumlah > 0);
