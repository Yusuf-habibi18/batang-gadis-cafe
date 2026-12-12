/** Pencarian menu. Murni (tanpa DOM) supaya bisa diuji dan dipakai di server maupun browser. */

/** Singkatan yang umum diketik orang -> kata yang dipakai di papan menu. */
const SINGKATAN: Record<string, string> = { nasgor: 'nasi goreng', migor: 'mie goreng' };

/** Huruf kecil, tanpa aksen, tanda baca menjadi spasi. */
export const rapikan = (s: string): string =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

/** Teks yang dicari untuk satu item: versi berspasi + versi rapat ("tuk tuk" dan "tuktuk"). */
export function indeks(...bagian: string[]): string {
  const rapi = bagian.map(rapikan).filter(Boolean);
  return [...rapi, ...rapi.map((b) => b.replaceAll(' ', ''))].join(' | ');
}

/** Kata kunci dari ketikan pengunjung. */
export const kataKunci = (ketikan: string): string[] =>
  rapikan(ketikan)
    .split(' ')
    .flatMap((k) => (SINGKATAN[k] ?? k).split(' '))
    .filter(Boolean);

export const cocok = (teksIndeks: string, kata: string[]): boolean => kata.every((k) => teksIndeks.includes(k));
