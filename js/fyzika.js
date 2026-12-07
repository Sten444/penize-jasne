// =====================================================================
//  FYZIKA: společný motor pro vzorce typu  X = A · B
//  (dráha = rychlost · čas, hmotnost = hustota · objem, síla = tlak · plocha…)
//
//  Stránka nejdřív načte svůj soubor s nastavením (např. js/rychlost.js),
//  který definuje VZOREC, a pak tenhle soubor.
//
//  VZOREC = {
//    X: { znak, nazev, jednotky: [[název, kolik základních jednotek], …] },  // součin
//    A: { … }, B: { … },                                                     // činitelé
//    vychozi: { hledam: 'A', X: [hodnota, jednotka], A: […], B: […], vysledek: jednotka }
//  }
// =====================================================================

// ---------- 1) VÝPOČET ----------
// hodnoty v základních jednotkách (SI); vrací hledanou hodnotu v SI
function spocitejVzorec(hledam, X, A, B) {
  if (hledam === 'X') return A * B;
  if (hledam === 'A') return B === 0 ? NaN : X / B;
  return A === 0 ? NaN : X / A;
}

// ---------- 2) STRÁNKA ----------
const V = VZOREC;
const KLICE = ['X', 'A', 'B'];
const fz = (n) => cz(n, 6);
const koef = (k, jedn) => V[k].jednotky.find((j) => j[0] === jedn)?.[1];

// Formulář postavíme z nastavení
$('kalk').innerHTML = `
  <p class="field-title">Co hledáš?</p>
  <div class="toggle" role="radiogroup" aria-label="Co hledáš">
    ${KLICE.map((k) => `<label><input type="radio" name="hledam" value="${k}"><span>${V[k].nazev} <small>${V[k].znak}</small></span></label>`).join('')}
  </div>
  ${KLICE.map((k) => `
    <div class="field" id="pole${k}">
      <span>${V[k].nazev[0].toUpperCase() + V[k].nazev.slice(1)} ${V[k].znak}</span>
      <div class="row2">
        <div class="input-money"><input id="h${k}" type="number" inputmode="decimal" min="0" step="any" aria-label="${V[k].nazev}"></div>
        <select id="j${k}" class="select" aria-label="Jednotka: ${V[k].nazev}">${V[k].jednotky.map((j) => `<option>${j[0]}</option>`).join('')}</select>
      </div>
    </div>`).join('')}
  <label class="field"><span>Výsledek chci v jednotkách</span><select id="jVysledek" class="select"></select></label>`;

function trojuhelnik(hledam) {
  const t = (k, x, y) => `<text x="${x}" y="${y}"${k === hledam ? ' class="hledam"' : ''}>${V[k].znak}</text>`;
  // Hledanou veličinu „zakroužkuje“ křída, jako když učitel ukazuje na tabuli
  const kruh = { X: [110, 72], A: [72, 135], B: [148, 135] }[hledam];
  return `<svg class="troj" viewBox="0 0 220 170" aria-hidden="true">
    <path d="M110 8 L212 162 L8 162 Z"/><path d="M48 104 L172 104 M110 104 L110 162"/>
    ${t('X', 110, 82)}${t('A', 72, 146)}<text x="110" y="146" style="font-size:22px">·</text>${t('B', 148, 146)}
    <circle cx="${kruh[0]}" cy="${kruh[1]}" r="23"/>
  </svg>`;
}

function prekresli(zmenaHledane = false) {
  const hledam = vybrano('hledam');
  KLICE.forEach((k) => ($('pole' + k).hidden = k === hledam));
  if (zmenaHledane || !$('jVysledek').options.length || $('jVysledek').dataset.pro !== hledam) {
    const puvodni = $('jVysledek').dataset.pro === hledam ? $('jVysledek').value : $('j' + hledam).value;
    $('jVysledek').innerHTML = V[hledam].jednotky.map((j) => `<option>${j[0]}</option>`).join('');
    $('jVysledek').value = puvodni;
    $('jVysledek').dataset.pro = hledam;
  }
  const ju = $('jVysledek').value;
  const zadane = KLICE.filter((k) => k !== hledam);

  ulozDoAdresy({
    hledam, jv: ju,
    ...Object.fromEntries(KLICE.flatMap((k) => (k === hledam ? [[k, null], ['j' + k, null]] : [[k, $('h' + k).value], ['j' + k, $('j' + k).value]]))),
  });
  $('vysledekLabel').textContent = `${V[hledam].nazev[0].toUpperCase() + V[hledam].nazev.slice(1)} ${V[hledam].znak} =`;
  ukazKresbu($('trojuhelnik'), trojuhelnik(hledam));

  const si = {}, kroky = [];
  const z = (k) => V[k].znak;
  kroky.push(hledam === 'X'
    ? `Vzorec: <b>${z('X')} = ${z('A')} · ${z('B')}</b> (v trojúhelníku jsou ${z('A')} a ${z('B')} vedle sebe → násobíš)`
    : `Vzorec: <b>${z(hledam)} = ${z('X')} : ${z(hledam === 'A' ? 'B' : 'A')}</b> (v trojúhelníku je ${z('X')} nad ${z(hledam === 'A' ? 'B' : 'A')} → dělíš)`);

  for (const k of zadane) {
    const h = cisloZ('h' + k), j = $('j' + k).value;
    if (!(h >= 0) || Number.isNaN(h)) {
      $('vysledek').textContent = '🤔'; $('vysledek')._hodnota = NaN;
      ukazPostup($('postup'), [`Zadej ${V[k].nazev} ${z(k)}.`], true);
      return;
    }
    si[k] = h * koef(k, j);
    const zakl = V[k].jednotky[0][0];
    if (koef(k, j) !== 1) kroky.push(`Převeď na základní jednotku: ${z(k)} = ${fz(h)} ${j} = <b>${fz(si[k])} ${zakl}</b>`);
  }

  const vysledekSI = spocitejVzorec(hledam, si.X, si.A, si.B);
  if (!Number.isFinite(vysledekSI)) {
    $('vysledek').textContent = '🤔'; $('vysledek')._hodnota = NaN;
    ukazPostup($('postup'), ['Nulou dělit nejde. Zadej nenulové číslo.'], true);
    return;
  }
  const zakl = (k) => V[k].jednotky[0][0];
  kroky.push(hledam === 'X'
    ? `Dosaď: ${z('X')} = ${fz(si.A)} · ${fz(si.B)} = <b>${fz(vysledekSI)} ${zakl('X')}</b>`
    : `Dosaď: ${z(hledam)} = ${fz(si.X)} : ${fz(si[hledam === 'A' ? 'B' : 'A'])} = <b>${fz(vysledekSI)} ${zakl(hledam)}</b>`);
  const vysledek = vysledekSI / koef(hledam, ju);
  if (koef(hledam, ju) !== 1) kroky.push(`Převeď na ${ju}: ${fz(vysledekSI)} ${zakl(hledam)} = <b>${fz(vysledek)} ${ju}</b>`);

  animujCislo($('vysledek'), vysledek, (n) => `${cz(n, 3)} ${ju}`);
  ukazPostup($('postup'), kroky);
}

// ---------- 3) UDÁLOSTI ----------
{
  const hl = ['X', 'A', 'B'].includes(zAdresy('hledam')) ? zAdresy('hledam') : V.vychozi.hledam;
  document.querySelector(`input[name="hledam"][value="${hl}"]`).checked = true;
  for (const k of KLICE) {
    const [h, j] = V.vychozi[k] || ['', V[k].jednotky[0][0]];
    $('h' + k).value = zAdresy(k) ?? h;
    const ja = zAdresy('j' + k);
    $('j' + k).value = ja && koef(k, ja) ? ja : j;
  }
  $('jVysledek').innerHTML = V[hl].jednotky.map((j) => `<option>${j[0]}</option>`).join('');
  $('jVysledek').dataset.pro = hl;
  const jv = zAdresy('jv');
  $('jVysledek').value = jv && koef(hl, jv) ? jv : V.vychozi.vysledek;
}
KLICE.forEach((k) => {
  $('h' + k).addEventListener('input', () => prekresli());
  $('j' + k).addEventListener('change', () => prekresli());
});
$('jVysledek').addEventListener('change', () => prekresli());
document.querySelectorAll('input[name="hledam"]').forEach((r) => r.addEventListener('change', () => prekresli(true)));
document.querySelectorAll('.priklady button').forEach((b) => b.addEventListener('click', () => {
  const p = JSON.parse(b.dataset.hodnoty);
  document.querySelector(`input[name="hledam"][value="${p.hledam}"]`).checked = true;
  for (const k of KLICE) if (p[k]) { $('h' + k).value = p[k][0]; $('j' + k).value = p[k][1]; }
  $('jVysledek').dataset.pro = '';
  prekresli(true);
  if (p.vysledek) { $('jVysledek').value = p.vysledek; prekresli(); }
  document.querySelector('.result').scrollIntoView({ behavior: MALO_POHYBU ? 'auto' : 'smooth', block: 'start' });
}));
nastavSdileni(() => `⚡ ${$('vysledekLabel').textContent} ${$('vysledek').textContent}. Spočítej si to s postupem:`);
prekresli();
