# bokreta.ro

A Bokréta – Brassói Magyar Egyetemisták Néptáncegyüttese weboldala. Astro-val készült statikus oldal, GitHub Pages-en fut, a `main` ágra küldött minden módosítás 1–2 percen belül automatikusan élesedik.

## Tartalom szerkesztése (programozás nélkül)

Minden szöveg és lista az `src/data` mappában van, egyszerű JSON-fájlokban:

| Fájl | Mi van benne |
|---|---|
| `site.json` | kapcsolati e-mail, közösségi linkek, számok a piros sávban |
| `tortenet.json` | az idővonal mérföldkövei (`"piszkozat": true` = rejtve, amíg nincs kész) |
| `fotok.json` | fotófal és Médiatár képei, kategóriával |
| `jubileum.json` | a „Fél évszázad” oldal szövegei |
| `tagok.json`, `vezetok.json` | névsor és vezetők (elérhetőséget soha ne írj ide) |
| `videok.json`, `interjuk.json` | YouTube-videók – amíg a `youtube` mező üres, nem jelennek meg |
| `albumok.json` | lapozható albumok linkjei |

A képek az `src/assets/kepek` mappába kerülnek; a JSON-ban elég a fájlnév (pl. `gala-finale.jpg`). Az oldal építéskor magától kicsinyíti és WebP-re alakítja őket, ezért nyugodtan feltölthető az eredeti fotó.

**A legegyszerűbb mód:** a [Pages CMS](https://app.pagescms.org) szerkesztőben GitHub-fiókkal belépve űrlapokon lehet szerkeszteni (a `.pages.yml` írja le a mezőket). Alternatíva: GitHubon a fájlra kattintva a ceruza ikonnal.

## Fejlesztés

```bash
npm install
npm run dev      # http://localhost:4321
npm run build    # a kész oldal a dist mappába kerül
```

## Domain

A `public/CNAME` fájl tartalma `bokreta.ro`. DNS a regisztrátornál:

- `A` rekordok a `@` névre: `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
- `CNAME` rekord a `www` névre: `<github-szervezet>.github.io`
