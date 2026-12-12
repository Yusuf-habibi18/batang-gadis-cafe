/**
 * Data terstruktur Schema.org — HANYA informasi terverifikasi:
 * nama, alamat, telepon, jam buka, kisaran harga, masakan, URL menu.
 */
import { business, hours } from './business';

const SCHEMA_DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

/** @param site alamat beranda lengkap, termasuk subfolder bila ada. */
export function restaurantJsonLd(site: URL) {
  const a = business.address;
  // Kelompokkan hari dengan jam yang sama.
  const groups = new Map<string, string[]>();
  for (const h of hours) {
    const key = `${h.open}|${h.close}`;
    groups.set(key, [...(groups.get(key) ?? []), SCHEMA_DAYS[h.day]]);
  }
  return {
    '@context': 'https://schema.org',
    '@type': 'Restaurant',
    '@id': new URL('#restoran', site).href,
    name: business.name,
    alternateName: business.shortName,
    url: site.href,
    telephone: business.phone.e164,
    address: {
      '@type': 'PostalAddress',
      streetAddress: `${a.street}, ${a.village}, ${a.district}`,
      addressLocality: a.city,
      addressRegion: a.region,
      postalCode: a.postalCode,
      addressCountry: a.country,
    },
    openingHoursSpecification: [...groups.entries()].map(([key, days]) => {
      const [opens, closes] = key.split('|');
      return { '@type': 'OpeningHoursSpecification', dayOfWeek: days, opens, closes };
    }),
    priceRange: business.priceRange,
    servesCuisine: business.servesCuisine,
    hasMenu: new URL('#menu', site).href,
    sameAs: [business.instagram.url],
  };
}

