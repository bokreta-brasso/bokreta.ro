"""Bokréta névsor importáló.
Használat:  python3 scripts/import_tagok.py Bokreta_Taglista.xlsx Bokreta_Vezetolista.xlsx
A táblázatból CSAK a nevet, a csatlakozás évét és a szerepet veszi át.
Telefon, e-mail, város SOHA nem kerül a weboldalra (GDPR).
Kimenet: src/data/tagok.json és src/data/vezetok.json
"""
import sys, json, re, unicodedata
import openpyxl, difflib

# nyilvánvaló elírások javítása (eredeti -> javított)
JAVITAS = {'Fhér Éva': 'Fehér Éva'}
# a táblázatból hiányzó tagok (név, év, szerep)
PLUSZ = [('Bálint Ferenc', 1976, 'Filmes, producer'), ('Magyar Árpád', 2010, 'Táncos')]
# mai (házassági) név: a lista a lánykori néven tartja, de erre is lehet keresni
MAI_NEV = {'Palkó Anna-Mária': 'Lőrincz Anna'}
# vezetőlista-név -> taglista-név, ahol az automatikus párosítás nem megy
VEZETO_ALIAS = {'Márton Katinka': 'Márton Katalin'}

def norm(s):
    s = unicodedata.normalize('NFD', s or '').encode('ascii', 'ignore').decode().lower()
    return re.sub(r'[^a-z ]', ' ', s).split()

SZEREP = {'zeneszek': 'Zenész', 'zenesz': 'Zenész', 'szolistak': 'Szólista', 'szolista': 'Szólista',
          'ballada mondo': 'Balladamondó', 'bemondo': 'Bemondó', 'tancos': 'Táncos',
          'szervezo': 'Szervező', 'rendezo': 'Rendező'}
def szerepek(s):
    if not s: return ['Táncos']
    s = re.sub(r'\(.*?\)', '', str(s))
    out = []
    for part in s.split('/'):
        k = ' '.join(norm(part))
        if k.startswith('zenekar vezeto'): k = 'zenesz'
        if k == 'vezeto': continue  # a vezetői szerep a vezetőlistából jön
        v = SZEREP.get(k, part.strip().capitalize())
        if v and v not in out: out.append(v)
    return out or ['Táncos']

def ev(x):
    m = re.search(r'(19|20)\d\d', str(x))
    return int(m.group(0)) if m else None

def tagok(path):
    wb = openpyxl.load_workbook(path, data_only=True)
    by = {}
    for ws in wb:
        for r in ws.iter_rows(min_row=4, max_row=min(ws.max_row, 400), values_only=True):
            r = list(r) + [None] * 9
            nev = r[3]
            if not isinstance(nev, str) or not nev.strip(): continue
            nev = ' '.join(nev.split())
            nev = JAVITAS.get(nev, nev)
            y = ev(r[2]) or ev(ws.title)
            k = ' '.join(norm(nev))
            # azonos név 8 évnél nagyobb különbséggel: valószínűleg másik ember
            n = 0
            while k + f'#{n}' in by and y and by[k + f'#{n}']['evek'] and y - max(by[k + f'#{n}']['evek']) > 8: n += 1
            t = by.setdefault(k + f'#{n}', {'nev': nev, 'evek': [], 'szerep': []})
            if y and y not in t['evek']: t['evek'].append(y)
            for s in szerepek(r[4]):
                if s not in t['szerep']: t['szerep'].append(s)
    for nev, y, sz in PLUSZ:
        if ' '.join(norm(nev)) + '#0' not in by:
            by[' '.join(norm(nev)) + '#0'] = {'nev': nev, 'evek': [y], 'szerep': [sz]}
    out = []
    for t in by.values():
        t['evek'].sort()
        d = {'nev': t['nev'], 'ev': t['evek'][0] if t['evek'] else None,
             'evek': t['evek'], 'szerep': ', '.join(sorted(t['szerep'], key=lambda x: (x != 'Táncos', x)))}
        if t['nev'] in MAI_NEV: d['ma'] = MAI_NEV[t['nev']]
        out.append(d)
    out.sort(key=lambda t: (t['ev'] or 9999, norm(t['nev'])))
    return out

def vezetok(path):
    wb = openpyxl.load_workbook(path, data_only=True)
    res = []
    for ws in wb:
        kat = 'zenekar' if 'zene' in ws.title.lower() else 'egyuttes'
        prev = None
        for r in ws.iter_rows(min_row=1, values_only=True):
            r = list(r) + [None] * 3
            nev, per = r[1], r[2]
            if not isinstance(nev, str) or 'vezet' in nev.lower(): continue
            nev = ' '.join(nev.split())
            if per:
                prev = {'kategoria': kat, 'idoszak': str(per).replace('-', '–').strip(), 'nevek': [nev]}
                res.append(prev)
            elif prev is not None:
                # üres időszak = az előző sorral közös időszak (társvezető)
                if nev not in prev['nevek']: prev['nevek'].append(nev)
    return res

def parosit(v, t):
    # a vezetőlista neveit a taglista nevéhez köti (pl. Kiss Brigitta ~ Kis Brigitta)
    kulcs = {' '.join(norm(x['nev'])): x['nev'] for x in t}
    for p in v:
        p['tagok'] = []
        for n in p['nevek']:
            k = ' '.join(norm(VEZETO_ALIAS.get(n, n)))
            m = kulcs.get(k) or (lambda c: kulcs[c[0]] if c else '')(difflib.get_close_matches(k, kulcs.keys(), 1, 0.86))
            if not m:
                c = [kk for kk in kulcs if kk.startswith(k) or k.startswith(kk)]
                m = kulcs[c[0]] if len(c) == 1 else ''
            p['tagok'].append(m)

if __name__ == '__main__':
    t = tagok(sys.argv[1]); v = vezetok(sys.argv[2]); parosit(v, t)
    json.dump(t, open('src/data/tagok.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    json.dump(v, open('src/data/vezetok.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print(len(t), 'tag,', len(v), 'vezetői időszak')
