/**
 * Garis sungai di bagian Cerita. Murni hitungan, dipakai dua kali: menggambar garisnya (server)
 * dan menaruh daun yang hanyut tepat di atasnya (browser).
 * Titik: [posisi mendatar dalam lebar layar (vw), posisi tegak dalam % tinggi panggung].
 */
export type Titik = [number, number];

/** Layar lebar: dunia 300vw. HP & tablet: 330vw. */
export const SUNGAI = {
  lebar: { panjang: 300, titik: [[-6, 90], [22, 93], [50, 80], [74, 62], [98, 74], [120, 84], [142, 60], [164, 68], [187, 50], [212, 82], [242, 90], [270, 74], [306, 66]] as Titik[] },
  sempit: { panjang: 330, titik: [[-10, 50], [30, 47], [70, 51], [100, 46], [128, 36], [168, 43], [208, 35], [240, 46], [280, 51], [340, 47]] as Titik[] },
};

/** Tinggi tengah sungai (%) di posisi x (vw), dilengkungkan halus antartitik. */
export function tengah(titik: Titik[], x: number): number {
  let i = 1;
  while (i < titik.length - 1 && titik[i][0] < x) i++;
  const [x0, y0] = titik[i - 1];
  const [x1, y1] = titik[i];
  const t = Math.min(1, Math.max(0, (x - x0) / (x1 - x0)));
  return y0 + ((y1 - y0) * (1 - Math.cos(t * Math.PI))) / 2;
}

/** Garis-garis arus sejajar yang menyempit dan melebar. Keluaran: atribut `d` pada kanvas panjang*10 x 1000. */
export function arus(s: { panjang: number; titik: Titik[] }, garis: number, lebar: number): string[] {
  const langkah = 6;
  return Array.from({ length: garis }, (_, k) => {
    const sisi = (k / (garis - 1)) * 2 - 1; // -1 tepi atas, 1 tepi bawah
    const pts: Titik[] = [];
    for (let x = -6; x <= s.panjang + 6; x += langkah) {
      const buka = lebar * (1 + 0.35 * Math.sin(x / 17) + 0.16 * Math.sin(x / 6.1 + 1));
      const riak = 0.5 * Math.sin(x / 8 + k * 1.3);
      pts.push([x * 10, (tengah(s.titik, x) + sisi * buka + riak) * 10]);
    }
    // Catmull-Rom menjadi Bezier supaya lengkungnya mulus
    let d = `M${pts[0].map(Math.round).join(' ')}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const [a, b, c, e] = [pts[Math.max(0, i - 1)], pts[i], pts[i + 1], pts[Math.min(pts.length - 1, i + 2)]];
      const n = [b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6, c[0], c[1]];
      d += `C${n.map(Math.round).join(' ')}`;
    }
    return d;
  });
}
