import type { ImageMetadata } from 'astro';

/**
 * Logo resmi: taruh file di src/assets/brand/logo.(png|jpg|webp|svg) — otomatis dipakai.
 * Selama file asli belum ada, dipakai gambar ulang sementara (brand/redraw/logo-mark.svg).
 */
const files = import.meta.glob<{ default: ImageMetadata }>('../assets/brand/logo.{png,jpg,jpeg,webp,svg}', { eager: true });
import redraw from '../assets/brand/redraw/logo-mark.svg';

export const logoIsOriginal = Object.keys(files).length > 0;
export const logo: ImageMetadata = Object.values(files)[0]?.default ?? redraw;
