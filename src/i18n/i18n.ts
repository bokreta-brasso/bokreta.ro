// Többnyelvűség (B változat): a nyitóoldal, a Fél évszázad és a Csokorba kötve oldal románul és angolul is.
// A felületi szövegek a ro.json / en.json szótárban vannak, kulcsuk a magyar szöveg.
// A tartalmi adatok (src/data/*.json) fordítása az adat/ro és adat/en mappában van: csak a szöveges mezők,
// ugyanabban a szerkezetben. Ami nincs lefordítva, magyarul jelenik meg.
import ro from './ro.json';
import en from './en.json';

export type Nyelv = 'hu' | 'ro' | 'en';
export const NYELVEK: { kod: Nyelv; nev: string; locale: string }[] = [
  { kod: 'hu', nev: 'Magyar', locale: 'hu_HU' },
  { kod: 'ro', nev: 'Română', locale: 'ro_RO' },
  { kod: 'en', nev: 'English', locale: 'en_GB' },
];
export const FORDITOTT = ['/', '/otven-ev/', '/csokorba-kotve/'];
// Ezek tartalma magyar marad, de /ro/ és /en/ alatt is megvannak, hogy a nyelv (menü, lábléc) ne váltson vissza.
export const KERETES = ['/mediatar/', '/bokretasok/'];

const szotar: Record<Nyelv, Record<string, string>> = { hu: {}, ro, en };

export function nyelvUrl(url: URL): Nyelv {
  const m = url.pathname.match(/^\/(ro|en)(\/|$)/);
  return (m?.[1] as Nyelv) ?? 'hu';
}

/** t('magyar szöveg', { n: 5 }) → a fordítás, a {n} helyére beírva */
export function forditas(ny: Nyelv) {
  return (s: string, v?: Record<string, string | number>) => {
    let r = szotar[ny][s] ?? s;
    if (v) for (const [k, x] of Object.entries(v)) r = r.replaceAll(`{${k}}`, String(x));
    return r;
  };
}

/** Magyar útvonal → az adott nyelvű változat, ha van; különben a magyar oldal */
export function link(ny: Nyelv, href: string) {
  if (ny === 'hu' || !href.startsWith('/')) return href;
  const [ut, hash] = href.split('#');
  const p = ut || '/';
  return FORDITOTT.includes(p) || KERETES.includes(p) ? `/${ny}${p}${hash ? `#${hash}` : ''}` : href;
}

/** Az aktuális oldal magyar útvonala (nyelvi előtag nélkül) */
export function alapUt(url: URL) {
  const p = url.pathname.replace(/^\/(ro|en)(?=\/|$)/, '') || '/';
  return p.endsWith('/') ? p : `${p}/`;
}

const atfed = (alap: any, ford: any): any => {
  if (ford === undefined || ford === null) return alap;
  if (Array.isArray(alap)) return alap.map((x, i) => atfed(x, Array.isArray(ford) ? ford[i] : undefined));
  if (alap && typeof alap === 'object') {
    const o: any = { ...alap };
    for (const k of Object.keys(ford)) o[k] = atfed(alap[k], ford[k]);
    return o;
  }
  return ford === '' ? alap : ford;
};

const fordAdat = import.meta.glob('./adat/*/*.json', { eager: true, import: 'default' }) as Record<string, any>;
/** adat(ny, 'jubileum', jub) → a magyar adat a lefordított szövegekkel */
export function adat<T>(ny: Nyelv, nev: string, alap: T): T {
  if (ny === 'hu') return alap;
  return atfed(alap, fordAdat[`./adat/${ny}/${nev}.json`]);
}
