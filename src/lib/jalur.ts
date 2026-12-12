/**
 * Alamat internal yang benar di domain sendiri ("/") maupun di subfolder
 * GitHub Pages ("/batang-gadis-cafe/"). Diatur lewat BASE_PATH saat build.
 */
const base = import.meta.env.BASE_URL.replace(/\/+$/, '');

/** jalur('/#menu') → "/#menu" atau "/batang-gadis-cafe/#menu". */
export const jalur = (path: string) => `${base}${path}`;

/** Apakah alamat ini halaman utama? */
export const diBeranda = (pathname: string) => /^\/?(index(\.html)?)?$/.test(pathname.slice(base.length));
