// =====================================================================
//  SPOLEČNÉ FUNKCE pro všechny stránky webu.
//  Načítá se na každé stránce PŘED skriptem konkrétní kalkulačky.
// =====================================================================

// Zkratka: $('hruba') místo document.getElementById('hruba')
const $ = (id) => document.getElementById(id);

// Formát peněz po česku: 1234567 → "1 234 567 Kč"
const kc = (n, desetiny = 0) =>
  Number(n).toLocaleString('cs-CZ', {
    minimumFractionDigits: desetiny,
    maximumFractionDigits: desetiny,
  }) + ' Kč';

// Číslo ze vstupního pole (prázdné nebo nesmysl = 0, nikdy záporné)
const cislo = (id) => Math.max(0, Number($(id).value) || 0);

// Uloží hodnoty do adresy stránky (?mzda=50000&deti=1), aby šel výsledek sdílet odkazem.
function ulozDoAdresy(hodnoty) {
  const url = new URL(location.href);
  for (const [klic, hodnota] of Object.entries(hodnoty)) {
    if (hodnota === null || hodnota === undefined || hodnota === '') url.searchParams.delete(klic);
    else url.searchParams.set(klic, hodnota);
  }
  history.replaceState(null, '', url);
}

// Přečte jednu hodnotu z adresy stránky (nebo null).
const zAdresy = (klic) => new URLSearchParams(location.search).get(klic);

// Do vstupních polí doplní hodnoty z adresy. Příklad: naplnZAdresy(['castka', 'urok'])
function naplnZAdresy(idPoli) {
  idPoli.forEach((id) => {
    const v = zAdresy(id);
    if (v !== null && $(id)) $(id).value = v;
  });
}

// Tlačítko „Sdílet“: na mobilu otevře nabídku sdílení, na počítači zkopíruje odkaz.
function nastavSdileni(textVysledku) {
  const btn = $('share');
  if (!btn) return;
  btn.addEventListener('click', async () => {
    const text = textVysledku();
    if (navigator.share) {
      try { await navigator.share({ title: document.title, text, url: location.href }); } catch {}
    } else {
      await navigator.clipboard.writeText(text + ' ' + location.href);
      $('shareMsg').hidden = false;
      setTimeout(() => ($('shareMsg').hidden = true), 2000);
    }
  });
}

// Zvýrazní v menu stránku, na které právě jsi.
// Funguje pro „hypoteka.html“ (z disku) i „/hypoteka“ (na internetu).
const jmenoStranky = (cesta) => cesta.replace(/\.html$/, '').replace(/^.*\//, '') || 'index';
document.querySelectorAll('.nav a').forEach((odkaz) => {
  if (jmenoStranky(odkaz.getAttribute('href')) === jmenoStranky(location.pathname)) odkaz.classList.add('active');
});
