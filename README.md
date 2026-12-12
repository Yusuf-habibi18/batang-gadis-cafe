# Website Batanggadis Resto & Cafe (Cibubur)

Situs **satu halaman** yang statis, dibuat dengan **Astro 7.5**. Tidak ada server, database, atau cookie. Desainnya berangkat dari mockup Stitch pemilik, lalu ditingkatkan menjadi pengalaman bergerak (hero sinematik, cerita yang mengikuti guliran, menu dan galeri interaktif). Ulasan pelanggan dan logo dipertahankan.

> **Situs:** https://yusuf-habibi18.github.io/batang-gadis-cafe/

## Menjalankan

```bash
npm install
npm run dev       # http://localhost:4321, reload otomatis
npm run build     # hasil di dist/
npm run preview   # menyajikan dist/
npm test          # unit test jam buka & pesan WhatsApp
npm run check     # cek tipe
```

## Struktur

- `src/pages/index.astro`: urutan bagian halaman.
- `src/components/`: satu file per bagian — `Hero`, `Cerita`, `MenuAndalan`, `MenuLengkap` (dialog), `Pengalaman`, `Reviews`, `Galeri`, `Kunjungan` (lokasi, peta, rencana kunjungan) — plus header, footer, tombol, ikon.
- `src/scripts/site.ts`: header, navigasi HP, gerak masuk, tombol WhatsApp melayang.
- `src/data/`: `business.json` (alamat, jam, kontak), `menu.json` (menu & harga), `reviews.json` (ulasan), `navigation.json`.
- `src/lib/sajian.ts`: hidangan di panggung menu (teks singkat, warna tema, bahan melayang). Nama dan harga diambil dari `menu.json`.
- `src/assets/photos/beranda/`: semua foto. `src/assets/photos/menu/`: potongan hidangan berlatar transparan untuk panggung menu.
- `src/styles/`: `tokens.css` (warna, font, jarak), `global.css`, dan `motion.css` (sistem gerak).

## Gerak
Tanpa pustaka animasi: CSS + IntersectionObserver. Beri `data-r="up"` (muncul naik) atau `data-r="mask"` (terbuka seperti tirai) pada elemen baru, dan `style="--d:80ms"` untuk jeda. Semua gerak mati bila pengunjung memilih "kurangi gerakan" di perangkatnya; tanpa JavaScript isi tetap tampil.

## Mengubah konten

- **Harga:** ubah `price` di `src/data/menu.json`. Hidangan di panggung menu diatur di `src/lib/sajian.ts` (syaratnya: punya potongan foto di `src/assets/photos/menu/`; urutan dan kelompok menyesuaikan sendiri); menu lengkap otomatis mengikuti `menu.json`.
- **Jam buka, alamat, kontak:** `src/data/business.json`.
- **Ulasan:** `src/data/reviews.json`. Salin teks persis dari Google Maps, jangan mengarang atau menambah rating rata-rata.
- **Logo:** simpan file asli sebagai `src/assets/brand/logo.png`. Sekarang memakai gambar ulang.
- **Foto:** timpa file dengan nama yang sama di `src/assets/photos/beranda/` (boleh .jpg/.png/.webp, hapus file lamanya).

### Foto saat ini adalah ilustrasi AI
Semua foto berasal dari mockup Stitch (lebar sekitar 512 px), bukan foto Batang Gadis. Keterangannya tertulis di hero, menu, pengalaman, galeri, dan footer. Setelah diganti foto asli, hapus keterangan "ilustrasi" di komponen-komponen tersebut dan `SiteFooter.astro`. `paviliun.png` dipotong karena gambar aslinya memuat papan nama tempat lain ("Bale D'Asa").

## Keamanan
CSP ada di `netlify.toml`. Satu skrip inline di `BaseLayout.astro` diizinkan lewat hash; bila skrip itu diubah, hash-nya harus dihitung ulang. `vite.build.assetsInlineLimit: 0` di `astro.config.mjs` jangan dihapus.

## Deploy
Setiap push ke `main` otomatis dibangun dan diterbitkan ke GitHub Pages lewat `.github/workflows/deploy.yml`. Nanti bila memakai domain sendiri, hapus `BASE_PATH` dan ubah `SITE_URL` di berkas itu. `netlify.toml` disimpan sebagai alternatif; header keamanannya hanya berlaku di Netlify.
