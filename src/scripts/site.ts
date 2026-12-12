/** Skrip global: kepala situs, navigasi HP, penanda bagian, gerak masuk, tombol bermagnet, pelacakan klik. */
import { track, type TrackEvent } from '../lib/track.ts';
import { ikutiGulir, jepit, tenang } from './gulir.ts';
import { pasangPenanda } from './penanda.ts';

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T | null;

// ---------- Dialog: tombol [data-close] dan klik di luar kotak menutup
document.querySelectorAll<HTMLDialogElement>('dialog').forEach((d) =>
  d.addEventListener('click', (e) => {
    if (e.target === d || (e.target as HTMLElement).closest('[data-close]')) d.close();
  }),
);

// ---------- Navigasi HP (dialog asli: Esc, jebakan fokus, dan fokus kembali sudah bawaan)
const toggle = $('nav-toggle');
const drawer = $<HTMLDialogElement>('nav-drawer');
if (toggle && drawer) {
  toggle.addEventListener('click', () => {
    drawer.showModal();
    toggle.setAttribute('aria-expanded', 'true');
  });
  drawer.addEventListener('close', () => toggle.setAttribute('aria-expanded', 'false'));
  drawer.addEventListener('click', (e) => {
    if ((e.target as HTMLElement).closest('a')) drawer.close();
  });
  matchMedia('(min-width: 1080px)').addEventListener('change', (e) => e.matches && drawer.close());
}

// ---------- Kepala situs + penanda bagian aktif + tombol WhatsApp melayang
const header = $('site-header');
const wa = $('wa-melayang');
const contact = $('kontak');
const stage = document.querySelector<HTMLElement>('[data-panggung]');
const cerita = document.querySelector<HTMLElement>('[data-cerita]');
const links = [...document.querySelectorAll<HTMLAnchorElement>('a[data-spy]')];
const targets = [...new Set(links.map((a) => a.hash.slice(1)))].map((id) => document.getElementById(id)).filter((el): el is HTMLElement => !!el);

let queued = false;
const update = () => {
  queued = false;
  const vh = window.innerHeight;
  if (header?.classList.contains('hd--over')) header.classList.toggle('is-solid', window.scrollY > 40);
  if (wa) {
    const nearContact = !!contact && contact.getBoundingClientRect().top < vh;
    // Di layar sempit, panggung menu punya tombol WhatsApp sendiri di posisi yang sama.
    const box = stage?.getBoundingClientRect();
    const onStage = window.innerWidth < 1280 && !!box && box.top < vh * 0.5 && box.bottom > vh * 0.6;
    // Di HP pendek, teks cerita memenuhi layar sampai ke sudut tombol.
    const kotak = cerita?.getBoundingClientRect();
    const diCerita = window.innerWidth < 600 && vh < 760 && !!kotak && kotak.top < vh * 0.5 && kotak.bottom > vh * 0.6;
    const on = window.scrollY > vh * 0.8 && !nearContact && !onStage && !diCerita;
    wa.classList.toggle('is-on', on);
    wa.inert = !on;
  }
  if (targets.length) {
    const atEnd = vh + window.scrollY >= document.documentElement.scrollHeight - 4;
    const passed = targets.filter((el) => el.getBoundingClientRect().top <= vh * 0.35);
    const current = atEnd ? targets[targets.length - 1] : (passed[passed.length - 1] ?? targets[0]);
    links.forEach((a) => (a.hash === `#${current.id}` ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
  }
};
const queue = () => {
  if (queued) return;
  queued = true;
  requestAnimationFrame(update);
};
window.addEventListener('scroll', queue, { passive: true });
window.addEventListener('resize', queue);
update();

// ---------- Penanda meluncur di menu kepala situs
document.querySelectorAll<HTMLElement>('[data-penanda]').forEach((el) => pasangPenanda(el, '[aria-current], [aria-pressed="true"]'));

// ---------- Foto bergeser di dalam bingkainya mengikuti posisi di layar
const jendela = [...document.querySelectorAll<HTMLElement>('.jendela')];
if (jendela.length && !tenang.matches) {
  const terlihat = new Set<HTMLElement>();
  const io = new IntersectionObserver((es) => es.forEach((e) => terlihat[e.isIntersecting ? 'add' : 'delete'](e.target as HTMLElement)), { rootMargin: '15% 0px' });
  jendela.forEach((el) => io.observe(el));
  ikutiGulir(
    () => window.scrollY / 1000,
    () => {
      const vh = window.innerHeight;
      const letak = [...terlihat].map((el) => [el, el.getBoundingClientRect()] as const);
      for (const [el, r] of letak) el.style.setProperty('--g', jepit((r.top + r.height / 2 - vh / 2) / (vh / 2 + r.height / 2), -1, 1).toFixed(3));
    },
    0.3,
  );
}

// ---------- Gerak masuk: sekali saja per elemen
const reveal = (rootMargin: string, selector: string) => {
  const io = new IntersectionObserver(
    (entries) =>
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.classList.add('is-in');
        io.unobserve(e.target);
      }),
    { rootMargin },
  );
  document.querySelectorAll(selector).forEach((el) => io.observe(el));
};
reveal('0px 0px -6% 0px', '[data-r]:not([data-r="mask"])');
reveal('0px 0px 12% 0px', '[data-r="mask"]'); // foto mulai terbuka sedikit sebelum masuk layar

// ---------- Setelah halaman utama selesai dimuat, unduh semua foto sisanya (±300 KB).
// Foto yang masih tertutup tirai atau tumpukan tidak dianggap "terlihat" oleh
// browser, jadi tanpa ini baru diunduh saat dibuka dan kotaknya sempat kosong.
const loadAll = () => document.querySelectorAll<HTMLImageElement>('img[loading="lazy"]').forEach((i) => (i.loading = 'eager'));
if (document.readyState === 'complete') loadAll();
else window.addEventListener('load', loadAll, { once: true });

// ---------- Tombol bermagnet: hanya tetikus, hanya bila gerak diizinkan
if (matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)').matches) {
  document.querySelectorAll<HTMLElement>('[data-magnet]').forEach((el) => {
    el.style.transition = 'translate 500ms cubic-bezier(0.16, 1, 0.3, 1), color 220ms, background-color 220ms, border-color 220ms';
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      el.style.translate = `${((e.clientX - r.left) / r.width - 0.5) * 14}px ${((e.clientY - r.top) / r.height - 0.5) * 10}px`;
    });
    el.addEventListener('pointerleave', () => (el.style.translate = '0 0'));
  });
}

// ---------- Pelacakan klik
document.addEventListener('click', (e) => {
  const el = (e.target as HTMLElement).closest<HTMLElement>('[data-track]');
  if (el) track(el.dataset.track as TrackEvent, el.dataset.trackLabel ? { lokasi: el.dataset.trackLabel } : {});
});
