# PenízeJasně: jak web funguje a checklist před spuštěním

Cvičný projekt: statický web (HTML + CSS + JS), bez frameworku a bez serveru.
Běží na **Cloudflare Workers** (statické soubory), nasazuje se automaticky z GitHubu stejně jako ostatní weby.
Adresa: https://penize-jasne.munsterdan.workers.dev

## Struktura

```
index.html              rozcestník (hlavní stránka)
cista-mzda.html         kalkulačky – každá = 1 stránka = 1 hledaný dotaz v Googlu
hypoteka.html
sporeni.html
dph.html
ochrana-soukromi.html   povinné pro AdSense / GDPR (doplň [údaje])
404.html                zobrazí se na neexistující adrese
styles.css              jeden společný styl, barvy nahoře v :root
favicon.svg             ikonka v záložce
og.png                  náhled při sdílení (1200×630)
_headers                bezpečnostní HTTP hlavičky
wrangler.jsonc          nastavení Cloudflare Workers (název, složka dist/, 404)
package.json            skripty: npm run build / preview / deploy
js/spolecne.js          pomocníci pro všechny stránky ($, kc, sdílení, adresa)
js/<kalkulacka>.js      každý: 1) VÝPOČET  2) STRÁNKA  3) UDÁLOSTI
_sablony/               hlavička, patička, „Spočítej si také“ – UPRAVUJ TADY
sestav.js               šablony → stránky, canonical/og podle domény, sitemap, robots, kopie do dist/
dist/                   SESTAVENÝ WEB – jen tohle jde na internet (není v Gitu)
                        odkazy v něm jsou čisté: /hypoteka místo hypoteka.html
```

## Jak přidat novou kalkulačku
1. Zkopíruj např. `dph.html` → `nova.html` a `js/dph.js` → `js/nova.js`.
2. Uprav `<title>`, `<meta name="description">`, formulář, výpočet a text pod ním.
3. Přidej odkaz do `_sablony/hlavicka.html` a `_sablony/dalsi.html` a dlaždici do `index.html`.
4. Spusť `node sestav.js`. Menu, patička a sitemap se aktualizují na všech stránkách.

> Princip „šablony + sestavení“ dělají i nástroje jako Eleventy nebo Astro.
> Až budeš mít klientský web s 20+ stránkami, sáhni po nich. Tady stačí 60 řádků.

## Nasazení (Cloudflare Workers z GitHubu)

Jednou nastavit, pak už jen `git push` a za 1–2 minuty je web venku.

1. Repozitář na GitHubu (`dist/` je v `.gitignore`, sestaví se na Cloudflare).
2. Cloudflare → **Workers & Pages → Create → Import a repository** → vybrat repo.
3. Nastavení buildu:
   - Build command: `node sestav.js`
   - Deploy command: `npx wrangler deploy` (název workeru a složku si vezme z `wrangler.jsonc`)
4. Hotovo, web poběží na **https://penize-jasne.munsterdan.workers.dev**.
   Každý push do `main` se nasadí sám.

**Vlastní doména (později):** Worker → Settings → Domains & Routes → přidat doménu.
Pak Settings → Build → **Build variables** → `DOMENA = https://tvoje-domena.cz`
(build variable, ne runtime vars) a spustit nový build. Canonical, og a sitemap se přepíšou.

**Proč čisté adresy:** Workers adresy `/hypoteka.html` přesměrují na `/hypoteka`.
Proto `sestav.js` v `dist/` rovnou odkazuje na `/hypoteka` a stejné adresy jsou v sitemap i canonical.
Google tak nevidí zbytečná přesměrování.

**Tajné klíče** (až bude formulář, platby…): jen jako Cloudflare **Secret**, lokálně `.dev.vars`
(je v `.gitignore`). Nikdy do `wrangler.jsonc`, do kódu ani do chatu.

**Po nasazení zkontroluj:**
- živé HTML: `curl -s https://penize-jasne.munsterdan.workers.dev/ | findstr PenízeJasně`
- `/neco-co-neexistuje` → ukáže 404 stránku
- securityheaders.com → hodnocení hlaviček (cíl A)
- PageSpeed Insights → mobil 90+
- Náhled odkazu: vlož adresu do Messengeru/WhatsAppu nebo do opengraph.xyz

## Checklist před spuštěním (platí i pro klientské weby)

**Obsah a právo**
- [ ] `ochrana-soukromi.html`: doplnit provozovatele a kontakt
- [ ] Ověřit sazby v `js/cista-mzda.js` (`SAZBY`) na financnisprava.cz. **V lednu 2027 aktualizovat!**
- [ ] Hranice 23 % daně a minimální mzda jsou dopočítané/neověřené. Zkontrolovat.

**SEO**
- [ ] Doména: výchozí je workers.dev; po připojení vlastní nastavit build variable `DOMENA`
- [ ] Každá stránka má unikátní `<title>` (≤ 60 znaků) a `description` (≤ 155 znaků) ✔
- [ ] Google Search Console: ověřit doménu a odeslat `sitemap.xml`
- [ ] Obrázek pro sdílení `og.png` ✔ (při změně názvu/barev ho vyměň)

**Technika**
- [ ] Otestovat na mobilu (většina návštěv) a v PageSpeed Insights (cíl 90+)
- [ ] Vyzkoušet neexistující adresu, musí se ukázat `404.html`
- [ ] Na internet jde jen `dist/`, zdrojáky a šablony zůstávají soukromé ✔

**Měření a reklama**
- [ ] Analytika: Plausible / Umami (bez cookies = bez lišty) nebo GA4 (vyžaduje souhlas)
- [ ] AdSense: žádat až s obsahem a návštěvností. Pak cookie lišta (Google CMP) + `ads.txt`
- [ ] Skript AdSense do `<head>`, reklamní bloky místo `<div class="ad-slot">`

## Testování lokálně
Sestav a spusť přesně to, co půjde na internet:
```
npm run preview
```
(= `node sestav.js` + `npx serve dist`; serve umí čisté adresy jako Cloudflare)
