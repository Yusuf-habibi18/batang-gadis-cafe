/** Foto halaman: nama file (tanpa ekstensi) di src/assets/photos/beranda/. */
import type { ImageMetadata } from 'astro';

const files = import.meta.glob<{ default: ImageMetadata }>('../assets/photos/beranda/*.{png,jpg,jpeg,webp,avif}', { eager: true });
const byName = new Map(Object.entries(files).map(([p, m]) => [p.split('/').pop()!.replace(/\.[^.]+$/, ''), m.default]));

export function foto(name: string): ImageMetadata {
  const hit = byName.get(name);
  if (!hit) throw new Error(`Foto "${name}" tidak ada di src/assets/photos/beranda/`);
  return hit;
}

/** Opsi <Picture> yang sama untuk semua foto. */
export const pic = { formats: ['avif', 'webp'] as ('avif' | 'webp')[], quality: 88, class: 'img' };

/** Potongan hidangan & bahan tanpa latar (PNG transparan) di src/assets/photos/menu/. */
const cut = import.meta.glob<{ default: ImageMetadata }>('../assets/photos/menu/*.{png,webp}', { eager: true });
const cutByName = new Map(Object.entries(cut).map(([p, m]) => [p.split('/').pop()!.replace(/\.[^.]+$/, ''), m.default]));

export function potongan(name: string): ImageMetadata {
  const hit = cutByName.get(name);
  if (!hit) throw new Error(`Potongan "${name}" tidak ada di src/assets/photos/menu/`);
  return hit;
}
