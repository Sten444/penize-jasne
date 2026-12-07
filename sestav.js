// =====================================================================
//  SESTAVENÍ WEBU:   node sestav.js
//
//  Spouští se lokálně po změně v _sablony/ i automaticky při nasazení
//  (Cloudflare Workers Builds: build command „node sestav.js“, deploy „npx wrangler deploy“).
//
//  Co dělá:
//   1) Do všech .html stránek vloží hlavičku, patičku a „Spočítej si také“
//      ze složky _sablony/ (mezi značky <!-- HLAVICKA --> … <!-- /HLAVICKA -->).
//   2) Doplní kanonickou adresu, og:url a og:image podle domény.
//   3) Vygeneruje sitemap.xml a robots.txt.
//   4) Zkopíruje jen veřejné soubory do složky dist/ – ta jde na internet.
//      (_sablony/, sestav.js, návod apod. zůstanou soukromé.)
//      V dist/ přepíše odkazy na čisté adresy: href="hypoteka.html" → href="/hypoteka".
//      Cloudflare Workers adresy s .html stejně přesměrují na verzi bez .html.
// =====================================================================

const fs = require('fs');
const path = require('path');

// Doména (bez lomítka na konci). Po připojení vlastní domény ji nastav v Cloudflare:
// Worker → Settings → Build → Build variables → DOMENA = https://tvoje-domena.cz
const DOMENA = (process.env.DOMENA || 'https://penize-jasne.munsterdan.workers.dev').replace(/\/+$/, '');

// Stránky, které nepatří do Googlu (nebudou v sitemap)
const MIMO_SITEMAP = ['404.html', 'ochrana-soukromi.html'];

// Co se zkopíruje do dist/ (kromě všech .html v kořeni)
const VEREJNE = ['styles.css', 'favicon.svg', 'og.png', 'js', '_headers', 'sitemap.xml', 'robots.txt', 'ads.txt'];

const KOREN = __dirname;
const DIST = path.join(KOREN, 'dist');
const sablona = (jmeno) => fs.readFileSync(path.join(KOREN, '_sablony', jmeno), 'utf8').trimEnd();

// Každý soubor v _sablony/ = jeden blok: hlavicka.html → <!--#HLAVICKA-->
const BLOKY = Object.fromEntries(
  fs.readdirSync(path.join(KOREN, '_sablony'))
    .filter((f) => f.endsWith('.html'))
    .map((f) => [path.basename(f, '.html').toUpperCase(), sablona(f)])
);

// Vloží blok mezi značky. Poprvé nahradí zástupný komentář <!--#JMENO-->.
function vlozBlok(html, jmeno, obsah) {
  const zabaleny = `<!-- ${jmeno} -->\n${obsah}\n<!-- /${jmeno} -->`;
  const znacky = new RegExp(`<!-- ${jmeno} -->[\\s\\S]*?<!-- /${jmeno} -->`);
  if (znacky.test(html)) return html.replace(znacky, zabaleny);
  return html.replace(`<!--#${jmeno}-->`, zabaleny);
}

// Nastaví (nebo přidá před styly) jeden řádek v <head>, poznaný podle `poznavaci` regexu.
function nastavVHead(html, poznavaci, radek) {
  return poznavaci.test(html)
    ? html.replace(poznavaci, radek)
    : html.replace('<link rel="stylesheet"', `${radek}\n  <link rel="stylesheet"`);
}

// Čistá cesta stránky: index.html → /, hypoteka.html → /hypoteka
const cesta = (soubor) => (soubor === 'index.html' ? '/' : '/' + soubor.replace(/\.html$/, ''));
const adresaStranky = (soubor) => DOMENA + cesta(soubor);
const stranky = fs.readdirSync(KOREN).filter((f) => f.endsWith('.html'));

// ---------- 1) a 2) stránky ----------
for (const soubor of stranky) {
  let html = fs.readFileSync(path.join(KOREN, soubor), 'utf8');

  for (const [jmeno, obsah] of Object.entries(BLOKY)) {
    let blok = obsah;
    // V „Spočítej si také“ nechceme odkaz na stránku, na které jsme.
    if (jmeno === 'DALSI') {
      blok = blok.split('\n').filter((r) => !r.includes(`href="${soubor}"`)).join('\n');
    }
    html = vlozBlok(html, jmeno, blok);
  }

  if (soubor !== '404.html') {
    // canonical = „pravá“ adresa stránky pro Google (bez ?mzda=… apod.)
    html = nastavVHead(html, /<link rel="canonical"[^>]*>/, `<link rel="canonical" href="${adresaStranky(soubor)}">`);
    // og:url a og:image = náhled při sdílení na Facebooku, WhatsAppu, Messengeru…
    html = nastavVHead(html, /<meta property="og:url"[^>]*>/, `<meta property="og:url" content="${adresaStranky(soubor)}">`);
    // Vlastní obrázek stránky (např. og-barf-kocka.png), jinak společný og.png
    const vlastniOg = `og-${soubor.replace(/\.html$/, '')}.png`;
    const og = fs.existsSync(path.join(KOREN, vlastniOg)) ? vlastniOg : 'og.png';
    html = nastavVHead(html, /<meta property="og:image"[^>]*>/, `<meta property="og:image" content="${DOMENA}/${og}">`);
  }

  if (!html.includes('rel="icon"')) {
    html = nastavVHead(html, /<link rel="icon"[^>]*>/, '<link rel="icon" href="favicon.svg" type="image/svg+xml">');
  }

  fs.writeFileSync(path.join(KOREN, soubor), html);
}
console.log(`✔ ${stranky.length} stránek (doména: ${DOMENA})`);

// ---------- 3) sitemap.xml a robots.txt ----------
const dnes = new Date().toISOString().slice(0, 10);
const url = stranky
  .filter((s) => !MIMO_SITEMAP.includes(s))
  .map((s) => `  <url><loc>${adresaStranky(s)}</loc><lastmod>${dnes}</lastmod></url>`)
  .join('\n');
fs.writeFileSync(
  path.join(KOREN, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${url}\n</urlset>\n`
);
fs.writeFileSync(path.join(KOREN, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${DOMENA}/sitemap.xml\n`);
console.log('✔ sitemap.xml, robots.txt');

// ---------- 4) dist/ ----------
fs.rmSync(DIST, { recursive: true, force: true });
fs.mkdirSync(DIST);
const ogObrazky = fs.readdirSync(KOREN).filter((f) => /^og-.+\.png$/.test(f));
for (const polozka of [...stranky, ...VEREJNE, ...ogObrazky]) {
  const zdroj = path.join(KOREN, polozka);
  if (!fs.existsSync(zdroj)) continue;
  if (polozka.endsWith('.html')) {
    // Odkazy na vlastní stránky → čisté adresy. Zdrojové soubory si .html nechávají,
    // aby šly otevřít i dvojklikem z disku.
    const html = fs.readFileSync(zdroj, 'utf8')
      .replace(/href="([a-z0-9-]+\.html)(#[^"]*)?"/g, (_, soubor, kotva = '') => `href="${cesta(soubor)}${kotva}"`);
    fs.writeFileSync(path.join(DIST, polozka), html);
  } else {
    fs.cpSync(zdroj, path.join(DIST, polozka), { recursive: true });
  }
}
console.log('✔ dist/ připraveno:', fs.readdirSync(DIST).join(', '));
