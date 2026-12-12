/**
 * Penanda yang meluncur ke pilihan aktif (menu kepala situs, kategori menu lengkap).
 * Cukup mengamati aria-current / aria-pressed, jadi skrip lain tidak perlu tahu.
 * Gaya: .penanda di dalam wadah .punya-penanda; posisi lewat --x --y --w --h.
 */
export function pasangPenanda(wadah: HTMLElement, aktif: string) {
  const el = document.createElement(wadah.matches('ul') ? 'li' : 'span');
  el.className = 'penanda';
  el.setAttribute('aria-hidden', 'true');
  wadah.prepend(el);
  wadah.classList.add('punya-penanda');
  const taruh = () => {
    const a = wadah.querySelector<HTMLElement>(aktif);
    el.style.opacity = a && a.offsetWidth ? '1' : '0';
    if (!a?.offsetWidth) return void el.classList.remove('is-siap');
    // offsetParent bisa <li>, jadi dihitung dari kotak layar
    const r = a.getBoundingClientRect();
    const w = wadah.getBoundingClientRect();
    const nilai = { '--x': r.left - w.left + wadah.scrollLeft - wadah.clientLeft, '--y': r.top - w.top + wadah.scrollTop - wadah.clientTop, '--w': r.width, '--h': r.height };
    for (const [k, v] of Object.entries(nilai)) el.style.setProperty(k, `${v.toFixed(1)}px`);
    if (!el.classList.contains('is-siap')) requestAnimationFrame(() => el.classList.add('is-siap')); // pertama kali: langsung di tempat
  };
  new MutationObserver(taruh).observe(wadah, { subtree: true, attributes: true, attributeFilter: ['aria-current', 'aria-pressed'] });
  new ResizeObserver(taruh).observe(wadah);
}
