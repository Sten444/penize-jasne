// =====================================================================
//  TROJČLENKA (přímá a nepřímá úměra)
// =====================================================================

// ---------- 1) VÝPOČET ----------
function spocitejTrojclenku(druh, a1, b1, a2) {
  if (![a1, b1, a2].every(Number.isFinite)) return { chyba: 'Vyplň všechna tři čísla.' };
  if (druh === 'prima' && a1 === 0) return { chyba: 'První číslo nesmí být nula (dělili bychom nulou).' };
  if (druh === 'neprima' && a2 === 0) return { chyba: 'U nepřímé úměry nesmí být druhé číslo nula.' };
  const x = druh === 'prima' ? (b1 * a2) / a1 : (b1 * a1) / a2;
  return { x };
}

// ---------- 2) STRÁNKA ----------
function sipkySvg(druh, a1, b1, a2, x) {
  const f = (n) => cz(n, 3);
  // Levý sloupec a1/a2, pravý b1/x. Šipka vpravo vždy od x nahoru; vlevo podle úměry.
  const nahoru = 'M0,22 L0,-22 M-8,-12 L0,-22 L8,-12';
  const dolu = 'M0,-22 L0,22 M-8,12 L0,22 L8,12';
  return `<svg viewBox="0 0 320 130" role="img">
    <text x="90" y="40" text-anchor="middle">${f(a1)}</text><text x="230" y="40" text-anchor="middle">${f(b1)}</text>
    <text x="90" y="104" text-anchor="middle">${f(a2)}</text><text x="230" y="104" text-anchor="middle" style="fill:var(--krida-zluta)">x = ${f(x)}</text>
    <text x="160" y="40" text-anchor="middle">…</text><text x="160" y="104" text-anchor="middle">…</text>
    <path class="kresli" style="fill:none;stroke:var(--krida);stroke-width:3;stroke-linecap:round" transform="translate(40 66)" d="${druh === 'prima' ? nahoru : dolu}"/>
    <path class="kresli" style="fill:none;stroke:var(--krida-zluta);stroke-width:3;stroke-linecap:round" transform="translate(290 66)" d="${nahoru}"/>
  </svg>`;
}

function prekresli() {
  const druh = vybrano('druh');
  const a1 = cisloZ('a1'), b1 = cisloZ('b1'), a2 = cisloZ('a2');
  ulozDoAdresy({ druh, a1, b1, a2 });
  const r = spocitejTrojclenku(druh, a1, b1, a2);
  if (r.chyba) {
    $('vysledek').textContent = '🤔'; $('vysledek')._hodnota = NaN;
    $('sipky').innerHTML = '';
    ukazPostup($('postup'), [r.chyba], true);
    return;
  }
  const f = (n) => cz(n, 4);
  animujCislo($('vysledek'), r.x, (n) => cz(n, 2));
  ukazKresbu($('sipky'), sipkySvg(druh, a1, b1, a2, r.x));
  ukazPostup($('postup'), druh === 'prima'
    ? [
        `Je to <b>přímá úměra</b>: kolikrát víc (nebo míň) prvního, tolikrát víc (nebo míň) druhého. Šipky míří stejně.`,
        `Zlomek piš ve směru šipky: x = ${f(b1)} · <span class="zlomek"><span>${f(a2)}</span><span>${f(a1)}</span></span>`,
        `x = ${f(b1 * a2)} : ${f(a1)} = <b>${f(r.x)}</b>`,
      ]
    : [
        `Je to <b>nepřímá úměra</b>: kolikrát víc prvního, tolikrát míň druhého (a naopak). Šipky míří opačně.`,
        `Zlomek piš ve směru šipky: x = ${f(b1)} · <span class="zlomek"><span>${f(a1)}</span><span>${f(a2)}</span></span>`,
        `x = ${f(b1 * a1)} : ${f(a2)} = <b>${f(r.x)}</b>`,
      ]);
}

// ---------- 3) UDÁLOSTI ----------
naplnZAdresy(['a1', 'b1', 'a2']);
radioZAdresy('druh');
['a1', 'b1', 'a2'].forEach((id) => $(id).addEventListener('input', prekresli));
document.querySelectorAll('input[name="druh"]').forEach((r) => r.addEventListener('change', prekresli));
nastavPriklady(prekresli);
nastavSdileni(() => 'Trojčlenka se šipkami a postupem 👉');
prekresli();
