// =====================================================================
//  ŘÍMSKÉ ČÍSLICE (oběma směry, 1–3999)
// =====================================================================

// ---------- 1) VÝPOČET ----------
const DILY = [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'],
  [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
const HODNOTA = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 };

// Číslo → římsky, i s rozkladem po řádech (1989 → 1000 + 900 + 80 + 9)
function naRimske(n) {
  const rady = [];
  for (const r of [1000, 100, 10, 1]) {
    const cast = Math.floor((n % (r * 10)) / r) * r;
    if (!cast) continue;
    let zbyva = cast, zapis = '';
    for (const [h, s] of DILY) while (zbyva >= h) { zapis += s; zbyva -= h; }
    rady.push([cast, zapis]);
  }
  return { rimske: rady.map((r) => r[1]).join(''), rady };
}

// Římsky → číslo. Platnost ověříme zpětným převodem (odhalí IIII, VX, IC…).
function zRimskych(t) {
  if (!/^[IVXLCDM]+$/.test(t)) return null;
  const kusy = [];
  for (let i = 0; i < t.length; i++) {
    const h = HODNOTA[t[i]], dalsi = HODNOTA[t[i + 1]] || 0;
    if (h < dalsi) { kusy.push([dalsi - h, t[i] + t[i + 1]]); i++; } else kusy.push([h, t[i]]);
  }
  const n = kusy.reduce((s, k) => s + k[0], 0);
  return { n, kusy, platne: n >= 1 && n <= 3999 && naRimske(n).rimske === t };
}

// ---------- 2) STRÁNKA ----------
function prekresli() {
  const t = $('vstup').value.trim().toUpperCase().replace(/\s/g, '');
  ulozDoAdresy({ x: t || null });
  const chyba = (msg) => {
    ukazVysledek($('vysledek'), '🤔');
    $('kosticky').innerHTML = '';
    ukazPostup($('postup'), [msg], true);
  };

  if (/^\d+$/.test(t)) {
    const n = Number(t);
    $('vysledekLabel').textContent = `${n} římsky`;
    if (n < 1 || n > 3999) return chyba('Římské číslice umí čísla od 1 do 3999.');
    const r = naRimske(n);
    ukazVysledek($('vysledek'), r.rimske);
    $('kosticky').innerHTML = r.rady.map(([h, s], i) => `<span style="--i:${i}">${s}<small>${h}</small></span>`).join('');
    ukazPostup($('postup'), [
      `Rozlož číslo na tisíce, stovky, desítky a jednotky: ${n} = <b>${r.rady.map((x) => x[0]).join(' + ')}</b>`,
      `Každou část zapiš římsky: ${r.rady.map(([h, s]) => `${h} = ${s}`).join(', ')}`,
      `Spoj to dohromady: <b>${r.rimske}</b>`,
    ]);
    return;
  }

  $('vysledekLabel').textContent = `${t || '…'} je`;
  if (!t) return chyba('Napiš číslo (třeba 2026) nebo římské číslice (třeba MMXXVI).');
  const r = zRimskych(t);
  if (!r) return chyba('Používej jen I, V, X, L, C, D, M nebo jen číslice 0–9.');
  if (!r.platne) {
    const spravne = r.n >= 1 && r.n <= 3999 ? naRimske(r.n).rimske : null;
    return chyba(`Tohle není správný zápis.${spravne ? ` Číslo ${r.n} se správně píše <b>${spravne}</b>.` : ''} Pamatuj: stejná číslice nejvýš 3× za sebou a odečítá se jen I, X, C.`);
  }
  ukazVysledek($('vysledek'), String(r.n));
  $('kosticky').innerHTML = r.kusy.map(([h, s], i) => `<span style="--i:${i}">${s}<small>${h}</small></span>`).join('');
  ukazPostup($('postup'), [
    `Rozděl na kousky zleva. Menší číslice před větší se odečítá: ${r.kusy.map(([h, s]) => (s.length === 2 ? `<b>${s}</b> = ${h}` : `${s} = ${h}`)).join(', ')}`,
    `Sečti je: ${r.kusy.map((k) => k[0]).join(' + ')} = <b>${r.n}</b>`,
  ]);
}

// ---------- 3) UDÁLOSTI ----------
if (zAdresy('x')) $('vstup').value = zAdresy('x');
$('vstup').addEventListener('input', prekresli);
nastavPriklady(prekresli);
nastavSdileni(() => `🏛️ ${$('vysledekLabel').textContent} ${$('vysledek').textContent}. Převeď si římské číslice:`);
prekresli();
