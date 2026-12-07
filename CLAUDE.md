# PenízeJasně: finanční kalkulačky

Cvičný projekt majitele: vlastní web s reklamou (AdSense), na kterém si zkouší celý postup před klientskou prací.
Technická kostra odpovídá skillu `novy-web`.

## Pravidla
- Komunikace, texty na webu i komentáře v kódu: **česky**, tykání, krátké věty.
- Statický web bez frameworku a bez závislostí. Žádný npm balíček bez dohody.
- Po každé změně v `_sablony/` nebo přidání stránky spusť `node sestav.js`. Bloky mezi `<!-- X -->…<!-- /X -->` ve stránkách ručně neupravuj.
- Testuj sestavený web: `npm run preview`. Na internet jde jen `dist/` (v něm čisté adresy `/hypoteka`).
- Nasazení: Cloudflare Workers (static assets) z GitHubu, build `node sestav.js`, deploy `npx wrangler deploy`.
  Worker `penize-jasne` → https://penize-jasne.munsterdan.workers.dev. Tajné klíče jen jako Cloudflare Secret / `.dev.vars`.
- Nastavení Cloudflare a GitHubu dělej s uživatelem po jednom kroku a čekej na něj.

## Kalkulačky
- Každá kalkulačka = vlastní stránka (= jeden hledaný dotaz) + `js/<nazev>.js` se třemi oddíly: 1) VÝPOČET (čistá funkce) 2) STRÁNKA 3) UDÁLOSTI.
- Sdílené pomocníky (`$`, `kc`, `cislo`, `ulozDoAdresy`, `naplnZAdresy`, `nastavSdileni`) ber z `js/spolecne.js`, neduplikuj je.
- Vstupy se ukládají do URL, aby šel výsledek sdílet odkazem.
- Pod kalkulačkou vždy: `.ad-slot`, užitečný text + časté otázky (SEO), poznámka „výpočet je orientační“.
- Nová kalkulačka: přidat odkaz do `_sablony/hlavicka.html`, `_sablony/dalsi.html` a dlaždici do `index.html`.

## Fakta a sazby
- Zákonné sazby (daně, pojištění, DPH) ověřuj na webu (financnisprava.cz, cssz.cz), ne z paměti, a uveď zdroj.
- Sazby mzdy jsou v `SAZBY` v `js/cista-mzda.js`. **Každý leden aktualizovat.**
- Hranice 23% daně (146 901 Kč/měs.) a minimální mzda 22 400 Kč pro rok 2026 jsou dopočtené/neověřené.

## Vzhled
Zelená `--brand: #1f8a5b`, systémové písmo, karty se zaoblením 16 px. Barvy jen přes proměnné v `:root` ve `styles.css`.
