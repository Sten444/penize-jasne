// =====================================================================
//  PYTHAGOROVA VĚTA (přepona, odvěsna, ověření pravoúhlosti)
// =====================================================================

// ---------- 1) VÝPOČET ----------
const f = (n) => cz(n, 4);
function spocitejPythagoras(hledam, a, b, c) {
  if (hledam === 'c') {
    if (!(a > 0 && b > 0)) return { chyba: 'Zadej obě odvěsny (kladná čísla).' };
    const c2 = a * a + b * b, v = Math.sqrt(c2);
    return { v, a, b, c: v, kroky: [
      'c² = a² + b²',
      `c² = ${f(a)}² + ${f(b)}² = ${f(a * a)} + ${f(b * b)} = <b>${f(c2)}</b>`,
      `c = √${f(c2)} = <b>${f(v)}</b>`,
    ] };
  }
  if (hledam === 'a') {
    if (!(a > 0 && c > 0)) return { chyba: 'Zadej přeponu c a jednu odvěsnu.' };
    if (a >= c) return { chyba: `Přepona musí být nejdelší strana! ${f(c)} není víc než ${f(a)}.` };
    const b2 = c * c - a * a, v = Math.sqrt(b2);
    return { v, a, b: v, c, kroky: [
      'b² = c² − a²  (přepona na druhou minus známá odvěsna na druhou)',
      `b² = ${f(c)}² − ${f(a)}² = ${f(c * c)} − ${f(a * a)} = <b>${f(b2)}</b>`,
      `b = √${f(b2)} = <b>${f(v)}</b>`,
    ] };
  }
  // ověření: nejdelší strana bude přepona
  if (!(a > 0 && b > 0 && c > 0)) return { chyba: 'Zadej všechny tři strany.' };
  const [x, y, z] = [a, b, c].sort((p, q) => p - q);
  if (x + y <= z) return { chyba: `Takový trojúhelník neexistuje: ${f(x)} + ${f(y)} není víc než ${f(z)}.` };
  const leva = x * x + y * y, prava = z * z;
  const ano = Math.abs(leva - prava) < 1e-9 * prava;
  return { ano, a: x, b: y, c: z, kroky: [
    `Nejdelší strana ${f(z)} by musela být přepona.`,
    `Kratší strany: ${f(x)}² + ${f(y)}² = ${f(x * x)} + ${f(y * y)} = <b>${f(leva)}</b>`,
    `Přepona: ${f(z)}² = <b>${f(prava)}</b>`,
    ano ? `${f(leva)} = ${f(prava)} ✔ Trojúhelník <b>je pravoúhlý</b>.`
        : `${f(leva)} ≠ ${f(prava)} ✘ Trojúhelník <b>není pravoúhlý</b>${leva > prava ? ' (je ostroúhlý)' : ' (je tupoúhlý)'}.`,
  ] };
}

// ---------- 2) STRÁNKA ----------
// Pravoúhlý trojúhelník se čtverci nad stranami
function nakresli(a, b, c) {
  const P = [[0, 0], [a, 0], [0, b]]; // pravý úhel v počátku
  const ctverecA = [[0, 0], [a, 0], [a, -a], [0, -a]];
  const ctverecB = [[0, 0], [0, b], [-b, b], [-b, 0]];
  const nx = b / c, ny = a / c; // vnější normála přepony
  const ctverecC = [[a, 0], [0, b], [c * nx, b + c * ny], [a + c * nx, c * ny]];
  const { bod } = prizpusob([...ctverecA, ...ctverecB, ...ctverecC], 320, 260, 18);
  const d = (body) => 'M' + body.map(bod).map((p) => p.map((n) => n.toFixed(1)).join(' ')).join(' L') + ' Z';
  const T = (pt, s) => { const [x, y] = bod(pt); return `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="middle">${s}</text>`; };
  const [rx, ry] = bod([0, 0]);
  return `<svg viewBox="0 0 320 260">
    <path class="tvar3 kresli" d="${d(ctverecA)}"/><path class="tvar2 kresli" d="${d(ctverecB)}"/>
    <path class="tvar kresli vypln" d="${d(ctverecC)}"/>
    <path class="tvar kresli" d="${d(P)}" style="fill:var(--tabule)"/>
    <path d="M${rx + 12} ${ry} L${rx + 12} ${ry - 12} L${rx} ${ry - 12}" fill="none" stroke="currentColor" stroke-width="2"/>
    ${T([a / 2, -a / 2], `a² = ${cz(a * a, 2)}`)}${T([-b / 2, b / 2], `b² = ${cz(b * b, 2)}`)}
    ${T([a / 2 + (c * nx) / 2, b / 2 + (c * ny) / 2], `c² = ${cz(c * c, 2)}`)}
  </svg>`;
}

function prekresli() {
  const hledam = vybrano('hledam');
  $('poleB').hidden = hledam === 'a';
  $('poleC').hidden = hledam === 'c';
  $('labelA').textContent = hledam === 'over' ? 'Strana a' : 'Odvěsna a';
  $('vysledekLabel').textContent = { c: 'Přepona c', a: 'Druhá odvěsna b', over: 'Je pravoúhlý?' }[hledam];

  const a = cisloZ('a'), b = cisloZ('b'), c = cisloZ('c');
  ulozDoAdresy({ hledam, a: $('a').value, b: hledam === 'a' ? null : $('b').value, c: hledam === 'c' ? null : $('c').value });
  const r = spocitejPythagoras(hledam, a, b, c);
  if (r.chyba) {
    $('vysledek').textContent = '🤔'; $('vysledek')._hodnota = NaN;
    ukazKresbu($('kresba'), '');
    ukazPostup($('postup'), [r.chyba], true);
    return;
  }
  if (hledam === 'over') { ukazVysledek($('vysledek'), r.ano ? 'Ano ✔' : 'Ne ✘'); $('vysledek')._hodnota = NaN; }
  else animujCislo($('vysledek'), r.v, (n) => cz(n, 3));
  // Obrázek se čtverci kreslíme jen u pravoúhlého trojúhelníku
  ukazKresbu($('kresba'), hledam === 'over' && !r.ano ? '' : nakresli(r.a, r.b, Math.hypot(r.a, r.b)));
  ukazPostup($('postup'), r.kroky);
}

// ---------- 3) UDÁLOSTI ----------
naplnZAdresy(['a', 'b', 'c']);
radioZAdresy('hledam');
['a', 'b', 'c'].forEach((id) => $(id).addEventListener('input', prekresli));
document.querySelectorAll('input[name="hledam"]').forEach((r) => r.addEventListener('change', prekresli));
nastavPriklady(prekresli);
nastavSdileni(() => 'Pythagorova věta s obrázkem a postupem 👉');
prekresli();
