import type { ImageMetadata } from 'astro';

// Minden kép az src/assets/kepek mappából jön. A JSON-fájlokban elég a fájlnevet megadni
// (pl. "gala-finale.jpg"); az Astro a build során automatikusan kicsinyíti és WebP/AVIF-re alakítja.
const osszes = import.meta.glob<{ default: ImageMetadata }>(
  '/src/assets/kepek/*.{jpg,jpeg,png,webp,JPG,JPEG,PNG}',
  { eager: true }
);

export function kep(nev: string): ImageMetadata {
  nev = nev.split('/').pop() || nev; // a szerkesztő teljes útvonalat is menthet
  const talalat = osszes[`/src/assets/kepek/${nev}`];
  if (!talalat) {
    throw new Error(
      `Hiányzó kép: "${nev}". Töltsd fel az src/assets/kepek mappába pontosan ezzel a névvel.`
    );
  }
  return talalat.default;
}

export const vanKep = (nev?: string) => !!nev && !!osszes[`/src/assets/kepek/${nev.split('/').pop()}`];
