// =====================================================================
//  OBJEM A POVRCH TĚLES (s obrázkem, postupem a litry)
// =====================================================================

// ---------- 1) VÝPOČET ----------
const f = (n) => cz(n, 3);
const PI = '3,14159…';
const TELESA = {
  krychle: {
    pole: [['a', 'Hrana a', 4]],
    vypocet: ({ a }, u) => ({
      V: a ** 3, S: 6 * a * a,
      kroky: [`V = a · a · a = ${f(a)} · ${f(a)} · ${f(a)} = <b>${f(a ** 3)} ${u}³</b>`,
              `S = 6 · a² = 6 · ${f(a * a)} = <b>${f(6 * a * a)} ${u}²</b> (6 stejných čtverců)`],
    }),
  },
  kvadr: {
    pole: [['a', 'Délka a', 5], ['b', 'Šířka b', 3], ['c', 'Výška c', 4]],
    vypocet: ({ a, b, c }, u) => ({
      V: a * b * c, S: 2 * (a * b + b * c + a * c),
      kroky: [`V = a · b · c = ${f(a)} · ${f(b)} · ${f(c)} = <b>${f(a * b * c)} ${u}³</b>`,
              `Stěny: a·b = ${f(a * b)}, b·c = ${f(b * c)}, a·c = ${f(a * c)} (každá je tam dvakrát)`,
              `S = 2 · (${f(a * b)} + ${f(b * c)} + ${f(a * c)}) = <b>${f(2 * (a * b + b * c + a * c))} ${u}²</b>`],
    }),
  },
  valec: {
    pole: [['r', 'Poloměr podstavy r', 3], ['v', 'Výška v', 10]],
    vypocet: ({ r, v }, u) => {
      const Sp = Math.PI * r * r, Spl = 2 * Math.PI * r * v;
      return {
        V: Sp * v, S: 2 * Sp + Spl,
        kroky: [`Podstava (kruh): π · r² = ${PI} · ${f(r * r)} = <b>${f(Sp)} ${u}²</b>`,
                `V = podstava · výška = ${f(Sp)} · ${f(v)} = <b>${f(Sp * v)} ${u}³</b>`,
                `Plášť (rozvinutý obdélník): 2 · π · r · v = <b>${f(Spl)} ${u}²</b>`,
                `S = 2 podstavy + plášť = 2 · ${f(Sp)} + ${f(Spl)} = <b>${f(2 * Sp + Spl)} ${u}²</b>`],
      };
    },
  },
  koule: {
    pole: [['r', 'Poloměr r', 5]],
    vypocet: ({ r }, u) => ({
      V: (4 / 3) * Math.PI * r ** 3, S: 4 * Math.PI * r * r,
      kroky: [`V = 4/3 · π · r³ = 4/3 · ${PI} · ${f(r ** 3)} = <b>${f((4 / 3) * Math.PI * r ** 3)} ${u}³</b>`,
              `S = 4 · π · r² = 4 · ${PI} · ${f(r * r)} = <b>${f(4 * Math.PI * r * r)} ${u}²</b>`],
    }),
  },
  kuzel: {
    pole: [['r', 'Poloměr podstavy r', 3], ['v', 'Výška v', 4]],
    vypocet: ({ r, v }, u) => {
      const s = Math.hypot(r, v), Sp = Math.PI * r * r;
      return {
        V: (Sp * v) / 3, S: Sp + Math.PI * r * s,
        kroky: [`V = 1/3 · π · r² · v = 1/3 · ${f(Sp)} · ${f(v)} = <b>${f((Sp * v) / 3)} ${u}³</b>`,
                `Strana kužele (Pythagorova věta): s = √(r² + v²) = √(${f(r * r)} + ${f(v * v)}) = <b>${f(s)} ${u}</b>`,
                `S = π · r² + π · r · s = ${f(Sp)} + ${f(Math.PI * r * s)} = <b>${f(Sp + Math.PI * r * s)} ${u}²</b>`],
      };
    },
  },
  jehlan: {
    pole: [['a', 'Hrana podstavy a', 6], ['v', 'Výška jehlanu v', 4]],
    vypocet: ({ a, v }, u) => {
      const w = Math.hypot(v, a / 2), S = a * a + 2 * a * w;
      return {
        V: (a * a * v) / 3, S,
        kroky: [`Podstava (čtverec): a² = <b>${f(a * a)} ${u}²</b>`,
                `V = 1/3 · a² · v = 1/3 · ${f(a * a)} · ${f(v)} = <b>${f((a * a * v) / 3)} ${u}³</b>`,
                `Výška boční stěny (Pythagorova věta): w = √(v² + (a/2)²) = √(${f(v * v)} + ${f((a / 2) ** 2)}) = <b>${f(w)} ${u}</b>`,
                `S = a² + 4 · (a · w : 2) = ${f(a * a)} + ${f(2 * a * w)} = <b>${f(S)} ${u}²</b>`],
      };
    },
  },
};

// Kolik litrů je 1 jednotka³
const LITRU = { mm: 1e-6, cm: 1e-3, dm: 1, m: 1000 };

// ---------- 2) STRÁNKA ----------
const hodnoty = {};

// Obrázky těles (náčrt) s popisky hodnot
function nakresli(t, h) {
  const T = (x, y, s) => `<text x="${x}" y="${y}" text-anchor="middle">${s}</text>`;
  const S = {
    krychle: `<path class="tvar kresli" d="M90 70 L200 70 L200 180 L90 180 Z"/><path class="tvar3 kresli" d="M90 70 L140 30 L250 30 L200 70 Z"/><path class="tvar2 kresli" d="M200 70 L250 30 L250 140 L200 180 Z"/>${T(145, 200, 'a = ' + f(h.a))}`,
    kvadr: `<path class="tvar kresli" d="M50 90 L210 90 L210 180 L50 180 Z"/><path class="tvar3 kresli" d="M50 90 L110 40 L270 40 L210 90 Z"/><path class="tvar2 kresli" d="M210 90 L270 40 L270 130 L210 180 Z"/>${T(130, 200, 'a = ' + f(h.a))}${T(268, 165, 'b = ' + f(h.b))}${T(30, 140, 'c = ' + f(h.c))}`,
    valec: `<path class="tvar kresli" d="M100 45 L100 165 A60 18 0 0 0 220 165 L220 45"/><ellipse class="tvar3 kresli" cx="160" cy="45" rx="60" ry="18"/><path class="pomocna kresli" d="M160 45 L220 45"/>${T(190, 38, 'r = ' + f(h.r))}${T(252, 110, 'v = ' + f(h.v))}`,
    koule: `<circle class="tvar kresli" cx="160" cy="105" r="80"/><ellipse class="pomocna kresli" cx="160" cy="105" rx="80" ry="22"/><path class="pomocna kresli" d="M160 105 L240 105"/>${T(200, 98, 'r = ' + f(h.r))}`,
    kuzel: `<path class="tvar kresli" d="M160 25 L225 170 A65 18 0 0 1 95 170 Z"/><path class="pomocna kresli" d="M160 25 L160 170 L225 170"/>${T(192, 192, 'r = ' + f(h.r))}${T(140, 110, 'v = ' + f(h.v))}`,
    jehlan: `<path class="tvar kresli" d="M160 25 L60 160 L180 190 Z"/><path class="tvar2 kresli" d="M160 25 L180 190 L265 150 Z"/><path class="pomocna kresli" d="M160 25 L160 168"/>${T(120, 205, 'a = ' + f(h.a))}${T(140, 110, 'v = ' + f(h.v))}`,
  };
  return `<svg viewBox="0 0 320 215">${S[t]}</svg>`;
}

function vykresliPole() {
  const t = TELESA[vybrano('teleso')];
  $('pole').innerHTML = t.pole.map(([id, popis, vychozi]) => `
    <label class="field"><span>${popis}</span>
      <div class="input-money"><input id="${id}" type="number" inputmode="decimal" min="0" step="any" value="${hodnoty[id] ?? vychozi}"><span class="jedn"></span></div>
    </label>`).join('');
  t.pole.forEach(([id]) => $(id).addEventListener('input', prekresli));
}

function prekresli() {
  const klic = vybrano('teleso'), t = TELESA[klic], u = $('jednotka').value;
  document.querySelectorAll('#pole .jedn').forEach((s) => (s.textContent = u));
  const h = {};
  t.pole.forEach(([id]) => { h[id] = cisloZ(id); hodnoty[id] = $(id).value; });
  ulozDoAdresy({ teleso: klic, j: u, a: null, b: null, c: null, r: null, v: null,
    ...Object.fromEntries(t.pole.map(([id]) => [id, $(id).value])) });

  const spatne = t.pole.find(([id]) => !(h[id] > 0));
  if (spatne) {
    ['objem', 'povrch'].forEach((id) => { $(id).textContent = '🤔'; $(id)._hodnota = NaN; });
    $('litry').textContent = '';
    ukazKresbu($('kresba'), '');
    ukazPostup($('postup'), [`Zadej kladné číslo: ${spatne[1]}.`], true);
    return;
  }
  const r = t.vypocet(h, u);
  animujCislo($('objem'), r.V, (n) => `${cz(n, 2)} ${u}³`);
  animujCislo($('povrch'), r.S, (n) => `${cz(n, 2)} ${u}²`);
  const l = r.V * LITRU[u];
  $('litry').innerHTML = `💧 Vejde se do něj <b>${cz(l, 3)} l</b>${l < 1 ? ` (${cz(l * 1000, 1)} ml)` : ''}`;
  ukazKresbu($('kresba'), nakresli(klic, h));
  ukazPostup($('postup'), r.kroky);
}

// ---------- 3) UDÁLOSTI ----------
radioZAdresy('teleso');
if (LITRU[zAdresy('j')]) $('jednotka').value = zAdresy('j');
for (const id of ['a', 'b', 'c', 'r', 'v']) if (zAdresy(id) !== null) hodnoty[id] = zAdresy(id);
vykresliPole();
document.querySelectorAll('input[name="teleso"]').forEach((r) => r.addEventListener('change', () => { vykresliPole(); prekresli(); }));
$('jednotka').addEventListener('change', prekresli);
nastavSdileni(() => `📦 Objem ${$('objem').textContent}, povrch ${$('povrch').textContent}. Spočítej si to s postupem:`);
prekresli();
