/**
 * Gerak yang mengikuti guliran. Satu putaran requestAnimationFrame untuk seluruh halaman,
 * dan hanya berjalan selama ada nilai yang belum sampai tujuannya. Guliran bawaan browser
 * tidak disentuh; yang dihaluskan hanya gambarnya, supaya roda tetikus tidak tersendat.
 */
export const tenang = matchMedia('(prefers-reduced-motion: reduce)');
export const jepit = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));

interface Ikatan {
  ukur: () => number;
  pakai: (v: number) => void;
  halus: number;
  kini: number | null;
}
const semua: Ikatan[] = [];
let raf = 0;
let lalu = 0;

const putar = (t: number) => {
  const dt = raf && lalu ? Math.min(64, t - lalu) : 16.7;
  lalu = t;
  const tujuan = semua.map((i) => i.ukur()); // semua ukuran dibaca dulu, baru ditulis
  let lagi = false;
  semua.forEach((i, n) => {
    const ke = tujuan[n];
    let v = i.kini === null || tenang.matches ? ke : i.kini + (ke - i.kini) * (1 - (1 - i.halus) ** (dt / 16.7));
    if (Math.abs(ke - v) < 0.0003) v = ke;
    if (v !== i.kini) i.pakai((i.kini = v));
    if (v !== ke) lagi = true;
  });
  raf = lagi ? requestAnimationFrame(putar) : 0;
  if (!raf) lalu = 0;
};
const minta = () => (raf ||= requestAnimationFrame(putar));

/** `ukur` memberi nilai tujuan dari posisi gulir, `pakai` menerima nilai yang sudah dihaluskan. */
export function ikutiGulir(ukur: () => number, pakai: (v: number) => void, halus = 0.14) {
  if (!semua.length) {
    addEventListener('scroll', minta, { passive: true });
    addEventListener('resize', minta);
  }
  semua.push({ ukur, pakai, halus, kini: null });
  minta();
}
