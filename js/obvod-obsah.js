// =====================================================================
//  OBVOD A OBSAH rovinných útvarů (s obrázkem a postupem)
// =====================================================================

// ---------- 1) VÝPOČET ----------
// Každý tvar: pole (id, popis, výchozí hodnota) a výpočet → { o, S, kroky, kresba }
// kresba = { body: [[x,y],…], popisky: [[i, text]…] (strana i → i+1), pomocne: [[[x,y],[x,y], text]] } nebo { kruh: r }
const f = (n) => cz(n, 3);
const TVARY = {
  ctverec: {
    pole: [['a', 'Strana a', 5]],
    vypocet: ({ a }, u) => ({
      o: 4 * a, S: a * a,
      kroky: [`o = 4 · a = 4 · ${f(a)} = <b>${f(4 * a)} ${u}</b>`, `S = a · a = ${f(a)} · ${f(a)} = <b>${f(a * a)} ${u}²</b>`],
      kresba: { body: [[0, 0], [a, 0], [a, a], [0, a]], popisky: [[0, `a = ${f(a)}`]] },
    }),
  },
  obdelnik: {
    pole: [['a', 'Strana a', 8], ['b', 'Strana b', 5]],
    vypocet: ({ a, b }, u) => ({
      o: 2 * (a + b), S: a * b,
      kroky: [`o = 2 · (a + b) = 2 · (${f(a)} + ${f(b)}) = <b>${f(2 * (a + b))} ${u}</b>`, `S = a · b = ${f(a)} · ${f(b)} = <b>${f(a * b)} ${u}²</b>`],
      kresba: { body: [[0, 0], [a, 0], [a, b], [0, b]], popisky: [[0, `a = ${f(a)}`], [1, `b = ${f(b)}`]] },
    }),
  },
  trojuhelnik: {
    pole: [['a', 'Strana a', 6], ['b', 'Strana b', 5], ['c', 'Strana c', 4]],
    vypocet: ({ a, b, c }, u) => {
      const [x, y, z] = [a, b, c].sort((p, q) => p - q);
      if (x + y <= z) return { chyba: `Takový trojúhelník neexistuje: ${f(x)} + ${f(y)} = ${f(x + y)}, a to není víc než ${f(z)}.` };
      const s = (a + b + c) / 2, S = Math.sqrt(s * (s - a) * (s - b) * (s - c));
      // Strana a leží dole, b je vpravo, c vlevo
      const px = (c * c - b * b + a * a) / (2 * a), py = Math.sqrt(Math.max(0, c * c - px * px));
      return {
        o: a + b + c, S,
        kroky: [
          `o = a + b + c = ${f(a)} + ${f(b)} + ${f(c)} = <b>${f(a + b + c)} ${u}</b>`,
          `Na obsah ze tří stran použij Heronův vzorec. Polovina obvodu: s = ${f(a + b + c)} : 2 = <b>${f(s)}</b>`,
          `S = √(s · (s − a) · (s − b) · (s − c)) = √(${f(s)} · ${f(s - a)} · ${f(s - b)} · ${f(s - c)})`,
          `S = √${f(s * (s - a) * (s - b) * (s - c))} = <b>${f(S)} ${u}²</b> (výška na stranu a je ${f((2 * S) / a)} ${u})`,
        ],
        kresba: { body: [[0, 0], [a, 0], [px, py]], popisky: [[0, `a = ${f(a)}`], [1, `b = ${f(b)}`], [2, `c = ${f(c)}`]],
                  pomocne: [[[px, py], [px, 0], `v = ${cz((2 * S) / a, 2)}`]] },
      };
    },
  },
  'trojuhelnik-v': {
    pole: [['a', 'Strana a', 6], ['v', 'Výška na stranu a', 4]],
    vypocet: ({ a, v }, u) => ({
      o: NaN, S: (a * v) / 2,
      kroky: [
        `S = a · v<sub>a</sub> : 2 = ${f(a)} · ${f(v)} : 2 = ${f(a * v)} : 2 = <b>${f((a * v) / 2)} ${u}²</b>`,
        'Obvod z výšky spočítat nejde. Potřebuješ všechny tři strany, vyber tvar „Trojúhelník“.',
      ],
      kresba: { body: [[0, 0], [a, 0], [a * 0.35, v]], popisky: [[0, `a = ${f(a)}`]], pomocne: [[[a * 0.35, v], [a * 0.35, 0], `v = ${f(v)}`]] },
    }),
  },
  kruh: {
    pole: [['r', 'Poloměr r', 3]],
    vypocet: ({ r }, u) => ({
      o: 2 * Math.PI * r, S: Math.PI * r * r,
      kroky: [
        `Průměr d = 2 · r = <b>${f(2 * r)} ${u}</b>`,
        `o = 2 · π · r = 2 · 3,14159… · ${f(r)} = <b>${f(2 * Math.PI * r)} ${u}</b>`,
        `S = π · r² = 3,14159… · ${f(r)}² = 3,14159… · ${f(r * r)} = <b>${f(Math.PI * r * r)} ${u}²</b>`,
      ],
      kresba: { kruh: r },
    }),
  },
  lichobeznik: {
    pole: [['a', 'Spodní základna a', 9], ['c', 'Horní základna c', 5], ['v', 'Výška v', 4], ['b', 'Rameno b (pro obvod)', 4.5], ['d', 'Rameno d (pro obvod)', 4.5]],
    vypocet: ({ a, c, v, b, d }, u) => {
      const S = ((a + c) * v) / 2;
      const maObvod = b > 0 && d > 0;
      const posun = (a - c) / 2;
      return {
        o: maObvod ? a + b + c + d : NaN, S,
        kroky: [
          maObvod ? `o = a + b + c + d = ${f(a)} + ${f(b)} + ${f(c)} + ${f(d)} = <b>${f(a + b + c + d)} ${u}</b>` : 'Pro obvod doplň i ramena b a d.',
          `S = (a + c) · v : 2 = (${f(a)} + ${f(c)}) · ${f(v)} : 2 = ${f((a + c) * v)} : 2 = <b>${f(S)} ${u}²</b>`,
        ],
        kresba: { body: [[0, 0], [a, 0], [a - posun, v], [posun, v]], popisky: [[0, `a = ${f(a)}`], [2, `c = ${f(c)}`]],
                  pomocne: [[[posun, v], [posun, 0], `v = ${f(v)}`]] },
      };
    },
  },
  kosoctverec: {
    pole: [['a', 'Strana a', 5], ['v', 'Výška v', 4]],
    vypocet: ({ a, v }, u) => {
      if (v > a) return { chyba: 'Výška kosočtverce nemůže být větší než jeho strana.' };
      const dx = Math.sqrt(a * a - v * v);
      return {
        o: 4 * a, S: a * v,
        kroky: [`o = 4 · a = 4 · ${f(a)} = <b>${f(4 * a)} ${u}</b>`, `S = a · v = ${f(a)} · ${f(v)} = <b>${f(a * v)} ${u}²</b>`],
        kresba: { body: [[0, 0], [a, 0], [a + dx, v], [dx, v]], popisky: [[0, `a = ${f(a)}`]], pomocne: [[[dx, v], [dx, 0], `v = ${f(v)}`]] },
      };
    },
  },
};

// ---------- 2) STRÁNKA ----------
const hodnoty = {}; // pamatuje si čísla i po přepnutí tvaru

function nakresli(k) {
  if (k.kruh) {
    return `<svg viewBox="0 0 320 210"><circle class="tvar kresli" cx="160" cy="105" r="80"/>
      <circle cx="160" cy="105" r="4" fill="currentColor"/>
      <path class="pomocna kresli" d="M160 105 L240 105"/><text x="200" y="96" text-anchor="middle">r = ${f(k.kruh)}</text></svg>`;
  }
  const vse = [...k.body, ...(k.pomocne || []).flatMap((p) => [p[0], p[1]])];
  const { bod } = prizpusob(vse);
  const B = k.body.map(bod);
  const stred = B.reduce((s, p) => [s[0] + p[0] / B.length, s[1] + p[1] / B.length], [0, 0]);
  const cesta = 'M' + B.map((p) => p.map((n) => n.toFixed(1)).join(' ')).join(' L') + ' Z';
  const popisky = (k.popisky || []).map(([i, text]) => {
    const p = B[i], q = B[(i + 1) % B.length];
    const mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2;
    const dx = mx - stred[0], dy = my - stred[1], l = Math.hypot(dx, dy) || 1;
    return `<text x="${(mx + (dx / l) * 18).toFixed(1)}" y="${(my + (dy / l) * 18 + 5).toFixed(1)}" text-anchor="middle">${text}</text>`;
  }).join('');
  const pomocne = (k.pomocne || []).map(([p, q, text]) => {
    const [x1, y1] = bod(p), [x2, y2] = bod(q);
    return `<path class="pomocna kresli" d="M${x1.toFixed(1)} ${y1.toFixed(1)} L${x2.toFixed(1)} ${y2.toFixed(1)}"/>
      <text x="${(x1 + 8).toFixed(1)}" y="${((y1 + y2) / 2).toFixed(1)}">${text}</text>`;
  }).join('');
  return `<svg viewBox="0 0 320 210"><path class="tvar kresli" d="${cesta}"/>${pomocne}${popisky}</svg>`;
}

function vykresliPole() {
  const t = TVARY[vybrano('tvar')];
  $('pole').innerHTML = t.pole.map(([id, popis, vychozi]) => `
    <label class="field"><span>${popis}</span>
      <div class="input-money"><input id="${id}" type="number" inputmode="decimal" min="0" step="any" value="${hodnoty[id] ?? vychozi}"><span class="jedn"></span></div>
    </label>`).join('');
  t.pole.forEach(([id]) => $(id).addEventListener('input', prekresli));
}

function prekresli() {
  const klic = vybrano('tvar'), t = TVARY[klic], u = $('jednotka').value;
  document.querySelectorAll('#pole .jedn').forEach((s) => (s.textContent = u));
  const h = {};
  t.pole.forEach(([id]) => { h[id] = cisloZ(id); hodnoty[id] = $(id).value; });
  ulozDoAdresy({ tvar: klic, j: u, ...Object.fromEntries(Object.keys(TVARY).flatMap((k) => TVARY[k].pole.map(([id]) => [id, null]))),
    ...Object.fromEntries(t.pole.map(([id]) => [id, $(id).value])) });

  const povinne = t.pole.filter(([id, popis]) => !popis.includes('pro obvod'));
  const spatne = povinne.find(([id]) => !(h[id] > 0));
  const r = spatne ? { chyba: `Zadej kladné číslo: ${spatne[1]}.` } : t.vypocet(h, u);
  if (r.chyba) {
    ['obvod', 'obsah'].forEach((id) => { $(id).textContent = '🤔'; $(id)._hodnota = NaN; });
    ukazKresbu($('kresba'), '');
    ukazPostup($('postup'), [r.chyba], true);
    return;
  }
  animujCislo($('obvod'), r.o, (n) => (Number.isFinite(n) ? `${cz(n, 2)} ${u}` : '–'));
  animujCislo($('obsah'), r.S, (n) => `${cz(n, 2)} ${u}²`);
  ukazKresbu($('kresba'), nakresli(r.kresba));
  ukazPostup($('postup'), r.kroky);
}

// ---------- 3) UDÁLOSTI ----------
radioZAdresy('tvar');
if (['mm', 'cm', 'dm', 'm', 'km'].includes(zAdresy('j'))) $('jednotka').value = zAdresy('j');
for (const k of Object.values(TVARY)) for (const [id] of k.pole) if (zAdresy(id) !== null) hodnoty[id] = zAdresy(id);
vykresliPole();
document.querySelectorAll('input[name="tvar"]').forEach((r) => r.addEventListener('change', () => { vykresliPole(); prekresli(); }));
$('jednotka').addEventListener('change', prekresli);
nastavSdileni(() => `📐 Obvod ${$('obvod').textContent}, obsah ${$('obsah').textContent}. Spočítej si to s postupem:`);
prekresli();
