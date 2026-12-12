// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// Domain produksi. Netlify otomatis mengisi `URL` saat build.
// Setelah domain resmi tersedia, isi `SITE_URL` di pengaturan Netlify.
const site = process.env.SITE_URL || process.env.URL || 'http://localhost:4321';

// Subfolder, hanya untuk GitHub Pages (diisi di .github/workflows/deploy.yml).
const base = process.env.BASE_PATH || '/';

export default defineConfig({
  site,
  base,
  trailingSlash: 'never',
  build: {
    // /menu -> dist/menu.html, dilayani Netlify sebagai /menu (tanpa garis miring).
    format: 'file',
    inlineStylesheets: 'auto',
  },
  vite: {
    build: {
      // Jangan inline skrip kecil: CSP di netlify.toml hanya mengizinkan satu skrip inline (ber-hash).
      assetsInlineLimit: 0,
    },
  },
  integrations: [
    sitemap({
      // Di subfolder, beranda muncul dua kali (dengan dan tanpa garis miring): simpan satu.
      filter: (page) => !page.includes('/404') && !(base !== '/' && page.endsWith(base)),
    }),
  ],
});
