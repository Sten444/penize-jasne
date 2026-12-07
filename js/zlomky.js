// =====================================================================
//  KALKULAČKA NA ZLOMKY s postupem
// =====================================================================

// ---------- 1) VÝPOČET ----------
const nsd = (x, y) => { x = Math.abs(x); y = Math.abs(y); while (y) [x, y] = [y, x % y]; return x || 1; };
const nsn = (x, y) => Math.abs(x * y) / nsd(x, y);

// Zkrátí zlomek a dá znaménko do čitatele
function zakladniTvar(c, j) {
  const d = nsd(c, j);
  const s = j < 0 ? -1 : 1;
  return { c: (s * c) / d, j: (s * j) / d, delitel: d };
}

// Vrací { vysledek: {c, j}, kroky: [...] } nebo { chyba }
function spocitejZlomky(a, b, op, c, d) {
  if (![a, b, c, d].every(Number.isInteger)) return { chyba: 'Zadej celá čísla.' };
  if (b === 0 || (op !== 'k' && d === 0)) return { chyba: 'Ve jmenovateli nesmí být nula. Nulou dělit nejde!' };
  if (op === '/' && c === 0) return { chyba: 'Dělit nulou nejde. Druhý zlomek je nula.' };

  const Z = (x, y) => `<span class="zlomek"><span>${x}</span><span>${y}</span></span>`;
  const kroky = [];
  let cit, jm;

  if (op === 'k') {
    cit = a; jm = b;
  } else if (op === '+' || op === '-') {
    const L = nsn(b, d);
    const a2 = a * (L / b), c2 = c * (L / d);
    const zn = op === '+' ? '+' : '−';
    if (b === d) kroky.push(`Zlomky už mají stejný jmenovatel <b>${b}</b>.`);
    else {
      kroky.push(`Najdi společný jmenovatel: nejmenší společný násobek ${b} a ${d} je <b>${L}</b>.`);
      kroky.push(`Rozšiř zlomky: ${Z(a, b)} = ${Z(a2, L)} (×${L / b}), ${Z(c, d)} = ${Z(c2, L)} (×${L / d})`);
    }
    cit = op === '+' ? a2 + c2 : a2 - c2; jm = L;
    kroky.push(`${op === '+' ? 'Sečti' : 'Odečti'} čitatele: ${Z(a2, L)} ${zn} ${Z(c2, L)} = ${Z(cit, L)}`);
  } else if (op === '*') {
    cit = a * c; jm = b * d;
    kroky.push(`Vynásob čitatele i jmenovatele: ${Z(a, b)} · ${Z(c, d)} = ${Z(`${a}·${c}`, `${b}·${d}`)} = ${Z(cit, jm)}`);
  } else {
    kroky.push(`Dělení = násobení převrácenou hodnotou: ${Z(a, b)} : ${Z(c, d)} = ${Z(a, b)} · ${Z(d, c)}`);
    cit = a * d; jm = b * c;
    kroky.push(`Vynásob: ${Z(`${a}·${d}`, `${b}·${c}`)} = ${Z(cit, jm)}`);
  }

  const v = zakladniTvar(cit, jm);
  if (v.delitel > 1) kroky.push(`Zkrať číslem <b>${v.delitel}</b> (největší společný dělitel): ${Z(cit, jm)} = ${Z(v.c, v.j)}`);
  else if (jm < 0) kroky.push(`Znaménko mínus přesuň do čitatele: ${Z(v.c, v.j)}`);
  else kroky.push(`Zlomek ${Z(v.c, v.j)} už je v základním tvaru, zkrátit nejde.`);
  return { vysledek: v, kroky, Z };
}

// ---------- 2) STRÁNKA ----------
function prekresli() {
  const op = $('op').value;
  $('druhy').style.visibility = op === 'k' ? 'hidden' : 'visible';
  const [a, b, c, d] = ['a', 'b', 'c', 'd'].map((id) => cisloZ(id));
  const r = spocitejZlomky(a, b, op, c, d);
  ulozDoAdresy({ a, b, op, c: op === 'k' ? null : c, d: op === 'k' ? null : d });

  if (r.chyba) {
    ukazVysledek($('vysledek'), '🤔');
    $('jinak').textContent = '';
    $('cokolada').innerHTML = '';
    ukazPostup($('postup'), [r.chyba], true);
    return;
  }

  const { c: C, j: J } = r.vysledek;
  ukazVysledek($('vysledek'), J === 1 ? String(C) : r.Z(C, J));

  const desetinne = C / J;
  const casti = [`desetinné číslo: <b>${cz(desetinne, 6)}</b>`];
  if (Math.abs(C) > J && J !== 1) {
    const cele = Math.trunc(C / J), zbytek = Math.abs(C % J);
    casti.unshift(`smíšené číslo: <b>${cele} ${r.Z(zbytek, J)}</b>`);
  }
  $('jinak').innerHTML = casti.join(' · ');

  // Čokoláda: jen pro kladné zlomky do 3 celých a jmenovatel do 12
  const cok = $('cokolada');
  if (C > 0 && J <= 12 && C / J <= 3) {
    const tabulek = Math.ceil(C / J);
    let html = '';
    for (let t = 0; t < tabulek; t++) {
      html += '<div>' + Array.from({ length: J }, (_, i) => {
        const k = t * J + i;
        return `<i style="--i:${k}" class="${k < C ? 'on' : ''}"></i>`;
      }).join('') + '</div>';
    }
    cok.innerHTML = html;
    cok.title = `${C} dílků z čokolád po ${J} dílcích`;
  } else cok.innerHTML = '';

  ukazPostup($('postup'), r.kroky);
}

// ---------- 3) UDÁLOSTI ----------
naplnZAdresy(['a', 'b', 'c', 'd']);
if (['+', '-', '*', '/', 'k'].includes(zAdresy('op'))) $('op').value = zAdresy('op');
['a', 'b', 'c', 'd'].forEach((id) => $(id).addEventListener('input', prekresli));
$('op').addEventListener('change', prekresli);
nastavPriklady(prekresli);
nastavSdileni(() => 'Kalkulačka na zlomky, která ukáže celý postup 👉');
prekresli();
