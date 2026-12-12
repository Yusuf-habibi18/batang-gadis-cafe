/// <reference types="astro/client" />

interface ImportMetaEnv {
  /** Domain yang terdaftar di Plausible, mis. "batanggadis.id". Kosong = analitik mati. */
  readonly PUBLIC_PLAUSIBLE_DOMAIN?: string;
  /** Website ID Umami Cloud. Dipakai hanya bila Plausible tidak diisi. */
  readonly PUBLIC_UMAMI_WEBSITE_ID?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
