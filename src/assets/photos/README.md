# Foto

Semua foto halaman ada di folder `beranda/`. Untuk mengganti, timpa dengan nama yang sama:
hero, ruang-makan, daun-ubi-tumbuk, ikan-sale, holat, sambal-tuktuk, kopi, keluarga, karaoke, paviliun.

`latar-hero.jpg` (dibalik mendatar, lepas fokus) dan `latar-karaoke.jpg` adalah versi buram dari `hero` dan `karaoke` untuk latar. Hidangan tajam di layar pembuka memakai potongan di `menu/`. Bila foto aslinya diganti, buat ulang juga latarnya.

Ukuran yang disarankan: lebar minimal 1600 px (.jpg, .png, atau .webp). Foto sekarang adalah ilustrasi AI dari mockup.

## Panggung menu (`menu/`)

PNG berlatar transparan, dipotong dari foto ilustrasi di atas: holat, daun-ubi-tumbuk, ikan-sale-balado, sambal-tuk-tuk, kopi-mandailing, kopi-susu-medan. Awalan `b-` = bahan melayang (hiasan, bukan daftar komposisi).

Diperbesar 3x dan dipertajam secara biasa (tanpa AI) dari foto 512 px, jadi detailnya tetap terbatas. Untuk foto asli: potret dari depan agak atas, latar polos, lebar minimal 1200 px, lalu hapus latarnya dan timpa dengan nama yang sama.

Belum punya foto yang layak untuk panggung: ikan bakar, paket nasi tempong, nasi & mie, cemilan, teh & non kopi.

## Video latar beranda (`public/video/`)

`hero-dapur-1080.mp4` (layar lebar) dan `hero-dapur-hp.mp4` (HP, tegak), poster `beranda/poster-hero-video.jpg`. Ilustrasi, bukan rekaman Batang Gadis: potongan adegan dapur (detik 10 sampai 14, tanpa suara, diperlambat) dari video promosi restoran karya Carl Mentner. Sebaiknya diganti rekaman Batang Gadis sendiri: timpa kedua berkas dengan nama yang sama (MP4 H.264 tanpa suara, 5 sampai 15 detik, ujungnya menyambung), lalu buat ulang posternya. Pengaturannya di `VIDEO` pada `src/components/Hero.astro`.
