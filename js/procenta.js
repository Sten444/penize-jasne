// =====================================================================
//  VÝPOČET PROCENT (postup přes 1 %)
// =====================================================================

// ---------- 1) VÝPOČET ----------
// typ: cast (p % z Z), procent (č z Z), zaklad (č je p %), zmena (Z ± p %)
function spocitejProcenta(typ, x, y, smer) {
  if (!Number.isFinite(x) || !Number.isFinite(y)) return { chyba: 'Vyplň obě čísla.' };
  const f = (n) => cz(n, 4);
  if (typ === 'cast') {
    const jedno = y / 100, v = jedno * x;
    return { v, jednotka: '', procenta: x, kroky: [
      `Základ ${f(y)} je 100 %.`,
      `1 % = ${f(y)} : 100 = <b>${f(jedno)}</b>`,
      `${f(x)} % = ${f(jedno)} · ${f(x)} = <b>${f(v)}</b>`,
    ], veta: `${f(x)} % z ${f(y)} je ${f(v)}` };
  }
  if (typ === 'procent') {
    if (y === 0) return { chyba: 'Celek (základ) nemůže být nula.' };
    const jedno = y / 100, v = (x / y) * 100;
    return { v, jednotka: ' %', procenta: v, kroky: [
      `Celek ${f(y)} je 100 %.`,
      `1 % = ${f(y)} : 100 = <b>${f(jedno)}</b>`,
      `Kolikrát se 1 % vejde do ${f(x)}? ${f(x)} : ${f(jedno)} = <b>${f(v)} %</b>`,
    ], veta: `${f(x)} z ${f(y)} je ${f(v)} %` };
  }
  if (typ === 'zaklad') {
    if (y === 0) return { chyba: 'Procenta nemůžou být nula.' };
    const jedno = x / y, v = jedno * 100;
    return { v, jednotka: '', procenta: y, kroky: [
      `${f(y)} % = ${f(x)}`,
      `1 % = ${f(x)} : ${f(y)} = <b>${f(jedno)}</b>`,
      `100 % = ${f(jedno)} · 100 = <b>${f(v)}</b>`,
    ], veta: `${f(x)} je ${f(y)} % z čísla ${f(v)}` };
  }
  // zmena: x = procenta, y = původní hodnota
  const nove = smer === 'nahoru' ? 100 + x : 100 - x;
  const jedno = y / 100, rozdil = jedno * x, v = smer === 'nahoru' ? y + rozdil : y - rozdil;
  return { v, jednotka: '', procenta: Math.min(100, Math.max(0, nove)), kroky: [
    `1 % = ${f(y)} : 100 = <b>${f(jedno)}</b>`,
    `${smer === 'nahoru' ? 'Zdražení' : 'Sleva'} ${f(x)} % = ${f(jedno)} · ${f(x)} = <b>${f(rozdil)}</b>`,
    `${f(y)} ${smer === 'nahoru' ? '+' : '−'} ${f(rozdil)} = <b>${f(v)}</b> (to je ${f(nove)} % původní hodnoty)`,
  ], veta: `${smer === 'nahoru' ? 'Po zdražení' : 'Po slevě'} o ${f(x)} %: ${f(v)}` };
}

// ---------- 2) STRÁNKA ----------
const POPISKY = {
  cast:    ['Procenta', '%', 'Z čísla (základ)', '', 'Kolik to je'],
  procent: ['Část', '', 'Z celku (základ)', '', 'Kolik je to procent'],
  zaklad:  ['Část (kolik to je)', '', 'Kolik je to procent', '%', 'Celek (základ)'],
  zmena:   ['O kolik procent', '%', 'Původní hodnota', '', 'Nová hodnota'],
};

// Mřížka 100 políček = 100 %
$('sto').innerHTML = Array.from({ length: 100 }, (_, i) => `<i style="--i:${i}"></i>`).join('');
const policka = [...$('sto').children];

function prekresli() {
  const typ = vybrano('typ'), smer = vybrano('smer');
  const [l1, j1, l2, j2, lv] = POPISKY[typ];
  $('label1').textContent = l1; $('jedn1').textContent = j1;
  $('label2').textContent = l2; $('jedn2').textContent = j2;
  $('vysledekLabel').textContent = lv;
  $('smerBox').hidden = typ !== 'zmena';

  const x = cisloZ('x'), y = cisloZ('y');
  ulozDoAdresy({ typ, x, y, smer: typ === 'zmena' ? smer : null });
  const r = spocitejProcenta(typ, x, y, smer);
  if (r.chyba) {
    $('vysledek').textContent = '🤔'; $('vysledek')._hodnota = NaN; $('veta').textContent = '';
    ukazPostup($('postup'), [r.chyba], true);
    policka.forEach((p) => p.classList.remove('on'));
    return;
  }
  animujCislo($('vysledek'), r.v, (n) => cz(n, 2) + r.jednotka);
  $('veta').textContent = r.veta;
  const zapnuto = Math.round(Math.min(100, Math.max(0, r.procenta)));
  policka.forEach((p, i) => p.classList.toggle('on', i < zapnuto));
  ukazPostup($('postup'), r.kroky);
}

// ---------- 3) UDÁLOSTI ----------
naplnZAdresy(['x', 'y']);
radioZAdresy('typ'); radioZAdresy('smer');
['x', 'y'].forEach((id) => $(id).addEventListener('input', prekresli));
document.querySelectorAll('input[type="radio"]').forEach((r) => r.addEventListener('change', prekresli));
nastavPriklady(prekresli);
nastavSdileni(() => `💯 ${$('veta').textContent}. Spočítej si procenta i s postupem:`);
prekresli();
