/**
 * Pelacakan konversi yang ramah privasi.
 * - Tidak pernah mengirim isi form atau data pribadi.
 * - Diam (no-op) sampai penyedia analitik dipasang (lihat README → Analitik).
 * Mendukung Plausible (window.plausible) dan Umami (window.umami).
 */
type Props = Record<string, string | number | boolean>;

declare global {
  interface Window {
    plausible?: (event: string, opts?: { props?: Props }) => void;
    umami?: { track: (event: string, data?: Props) => void };
  }
}

export type TrackEvent =
  | 'whatsapp_click'
  | 'phone_click'
  | 'directions_click'
  | 'reservation_submit'
  | 'event_inquiry_submit'
  | 'menu_search'
  | 'menu_item_open'
  | 'menu_category'
  | 'copy_address'
  | 'map_open';

export function track(event: TrackEvent, props: Props = {}): void {
  try {
    if (typeof window.plausible === 'function') window.plausible(event, { props });
    else if (window.umami?.track) window.umami.track(event, props);
    if (import.meta.env.DEV) console.debug('[track]', event, props);
  } catch {
    /* analitik tidak boleh mengganggu pengunjung */
  }
}
