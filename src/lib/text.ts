/** Normalisasi teks untuk pencarian: huruf kecil, tanpa aksen, spasi rapi. */
export function normalize(s: string): string {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9+]+/g, ' ')
    .trim();
}

export const searchKey = (parts: string[]): string => normalize(parts.join(' '));
