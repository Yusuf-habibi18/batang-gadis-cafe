/**
 * Satu-satunya pintu akses data menu. Komponen tidak boleh mengimpor
 * menu.json langsung — ganti isi file ini saja bila pindah ke CMS (Sanity).
 */
import raw from '../data/menu.json';

export type LabelId = 'khas-mandailing';

export interface MenuItem {
  id: string;
  name: string;
  /** Rupiah, bilangan bulat. null = tidak ada harga (mis. pilihan sambal). */
  price: number | null;
  labels?: LabelId[];
  needsConfirmation?: boolean;
  /** Isi paket (khusus Paket 1–10). */
  contents?: string[];
  /** Belum ada data terverifikasi — diisi nanti oleh pemilik. */
  description?: string;
  /** Path gambar di /public, diisi bila foto asli tersedia. */
  image?: string;
}

export interface MenuSection {
  id: string;
  name: string;
  display: 'list' | 'cards' | 'choices';
  items: MenuItem[];
}

export interface MenuCategory {
  id: string;
  name: string;
  sections: MenuSection[];
}

export interface Highlight {
  id: string;
  label: string;
  category: string;
  items: string[];
}

export interface Menu {
  meta: {
    sourceLabel: string;
    sourceDate: string;
    sourceNote: string;
    currency: string;
    serviceFeePercent: number;
  };
  labels: Record<LabelId, { name: string }>;
  highlights: Highlight[];
  categories: MenuCategory[];
}

export interface FlatItem extends MenuItem {
  categoryId: string;
  categoryName: string;
  sectionId: string;
  sectionName: string;
  display: MenuSection['display'];
}

/** Validasi saat build: data yang salah menggagalkan build, bukan tampil rusak. */
function validate(menu: Menu): Menu {
  const ids = new Set<string>();
  const problems: string[] = [];
  const displays = new Set(['list', 'cards', 'choices']);
  for (const c of menu.categories) {
    if (!c.id || !c.name) problems.push(`Kategori tanpa id/nama`);
    if (ids.has(c.id)) problems.push(`ID kategori ganda: ${c.id}`);
    ids.add(c.id);
    for (const s of c.sections) {
      if (!displays.has(s.display)) problems.push(`Tampilan tidak dikenal di ${s.id}: ${s.display}`);
      for (const i of s.items) {
        if (!i.id || !i.name) problems.push(`Item tanpa id/nama di ${s.id}`);
        if (ids.has(i.id)) problems.push(`ID ganda: ${i.id}`);
        ids.add(i.id);
        if (i.price !== null && (!Number.isInteger(i.price) || i.price <= 0))
          problems.push(`Harga tidak valid untuk ${i.id}: ${i.price}`);
        if (i.price === null && s.display !== 'choices') problems.push(`Harga kosong untuk ${i.id}`);
        if (s.display === 'cards' && !i.contents?.length) problems.push(`Paket tanpa isi: ${i.id}`);
        for (const l of i.labels ?? []) if (!(l in menu.labels)) problems.push(`Label tidak dikenal: ${l}`);
      }
    }
  }
  for (const h of menu.highlights) {
    for (const id of h.items) if (!ids.has(id)) problems.push(`Highlight menunjuk item yang tidak ada: ${id}`);
    if (!menu.categories.some((c) => c.id === h.category)) problems.push(`Highlight kategori tidak ada: ${h.category}`);
  }
  if (problems.length) throw new Error(`Data menu tidak valid:\n- ${problems.join('\n- ')}`);
  return menu;
}

const menu = validate(raw as Menu);

const flat: FlatItem[] = menu.categories.flatMap((c) =>
  c.sections.flatMap((s) =>
    s.items.map((i) => ({
      ...i,
      categoryId: c.id,
      categoryName: c.name,
      sectionId: s.id,
      sectionName: s.name,
      display: s.display,
    })),
  ),
);
const byId = new Map(flat.map((i) => [i.id, i]));

export const getMenu = (): Menu => menu;
export const getCategories = (): MenuCategory[] => menu.categories;
export const getAllItems = (): FlatItem[] => flat;
export const getPricedItems = (): FlatItem[] => flat.filter((i) => i.price !== null);

export function getItem(id: string): FlatItem {
  const item = byId.get(id);
  if (!item) throw new Error(`Item menu tidak ditemukan: ${id}`);
  return item;
}

export const getItems = (ids: string[]): FlatItem[] => ids.map(getItem);

export function getSection(id: string): MenuSection & { categoryId: string } {
  for (const c of menu.categories) {
    const s = c.sections.find((x) => x.id === id);
    if (s) return { ...s, categoryId: c.id };
  }
  throw new Error(`Bagian menu tidak ditemukan: ${id}`);
}

export const countPriced = (categoryId?: string): number =>
  flat.filter((i) => i.price !== null && (!categoryId || i.categoryId === categoryId)).length;

/** 55000 -> "Rp55.000" */
export function formatPrice(price: number | null): string {
  if (price === null) return '';
  return `Rp${String(price).replace(/\B(?=(\d{3})+(?!\d))/g, '.')}`;
}

/** 25000 -> "25rb" */
export const formatShort = (price: number) => `${Math.round(price / 1000)}rb`;

export const labelName = (id: LabelId) => menu.labels[id].name;

/** Data ringkas untuk lembar detail di browser (tanpa duplikasi sumber). */
export function toClientItem(i: FlatItem) {
  return {
    id: i.id,
    name: i.name,
    price: i.price,
    priceText: i.price === null ? 'Tanya staf' : formatPrice(i.price),
    category: i.categoryName,
    categoryId: i.categoryId,
    section: i.sectionName,
    labels: (i.labels ?? []).map(labelName),
    needsConfirmation: !!i.needsConfirmation,
    contents: i.contents ?? [],
    description: i.description ?? '',
    image: i.image ?? '',
  };
}
export type ClientItem = ReturnType<typeof toClientItem>;
