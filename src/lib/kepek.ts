import type { ImageMetadata } from 'astro';

// Minden kép az src/assets/kepek mappából jön. A JSON-fájlokban elég a fájlnevet megadni
// (pl. "gala-finale.jpg"); az Astro a build során automatikusan kicsinyíti és WebP/AVIF-re alakítja.
const osszes = import.meta.glob<{ default: ImageMetadata }>(
  '/src/assets/kepek/**/*.{jpg,jpeg,png,webp,JPG,JPEG,PNG}',
  { eager: true }
);

export function kep(nev: string): ImageMetadata {
  // Almappás útvonal (pl. "mediatar/desag/desag-278.jpg") vagy csak fájlnév
  const tiszta = nev.replace(/^\/?(src\/assets\/kepek\/)?/, '');
  const talalat = osszes[`/src/assets/kepek/${tiszta}`] ?? osszes[`/src/assets/kepek/${tiszta.split('/').pop()}`];
  if (!talalat) {
    throw new Error(
      `Hiányzó kép: "${nev}". Töltsd fel az src/assets/kepek mappába pontosan ezzel a névvel.`
    );
  }
  return talalat.default;
}

export const vanKep = (nev?: string) => !!nev && !!osszes[`/src/assets/kepek/${nev.split('/').pop()}`];

// Egy almappa összes képe (pl. "mediatar/gala"), fájlnév szerint rendezve
export function mappaKepei(mappa: string): { nev: string; kep: ImageMetadata }[] {
  const elotag = `/src/assets/kepek/${mappa.replace(/\/$/, '')}/`;
  return Object.entries(osszes)
    .filter(([ut]) => ut.startsWith(elotag) && !ut.slice(elotag.length).includes('/'))
    .sort(([a], [b]) => a.localeCompare(b, 'hu', { numeric: true }))
    .map(([ut, m]) => ({ nev: ut.slice('/src/assets/kepek/'.length), kep: m.default }));
}
