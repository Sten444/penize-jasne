// =====================================================================
//  ŠKOLA: společné pomocníky pro školní kalkulačky.
//  Načítá se po js/spolecne.js a před skriptem konkrétní kalkulačky.
// =====================================================================

const MALO_POHYBU = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Číslo po česku bez zbytečných nul: 2.50 → "2,5", 1234567.891 → "1 234 567,891"
function cz(n, desetin = 4) {
  if (!Number.isFinite(n)) return '–';
  const r = Number(n.toFixed(desetin)); // ořízne chyby typu 0.1 + 0.2
  if (Math.abs(r) >= 1e15 || (r !== 0 && Math.abs(r) < Math.pow(10, -desetin))) {
    return n.toExponential(3).replace('.', ',').replace('e', ' · 10^');
  }
  return r.toLocaleString('cs-CZ', { maximumFractionDigits: desetin });
}

// Číslo ze vstupu, i se zápornými hodnotami a s čárkou. Prázdné = NaN.
function cisloZ(id) {
  const t = String($(id).value).trim().replace(',', '.').replace(/\s/g, '');
  return t === '' ? NaN : Number(t);
}

// Výsledek se „napočítá“ od staré hodnoty k nové.
function animujCislo(el, cil, format) {
  const start = Number.isFinite(el._hodnota) ? el._hodnota : 0;
  el._hodnota = cil;
  cancelAnimationFrame(el._snimek);
  if (MALO_POHYBU || !Number.isFinite(cil) || !Number.isFinite(start)) { el.textContent = format(cil); return; }
  const t0 = performance.now();
  const krok = (t) => {
    const p = Math.min(1, (t - t0) / 450);
    const e = 1 - Math.pow(1 - p, 3);
    el.textContent = format(p === 1 ? cil : start + (cil - start) * e);
    if (p < 1) el._snimek = requestAnimationFrame(krok);
  };
  el._snimek = requestAnimationFrame(krok);
}

// Výsledek jako text (zlomky, římská čísla…) s „poskočením“, jen když se změní.
function ukazVysledek(el, html) {
  if (el.innerHTML === html) return;
  el.innerHTML = html;
  el.classList.remove('pop');
  void el.offsetWidth; // restart animace
  el.classList.add('pop');
}

// Postup krok za krokem. Kroky = pole HTML textů. Animuje se jen při změně.
function ukazPostup(el, kroky, chyba = false) {
  const html = kroky.map((k, i) => `<li style="--i:${i}"${chyba ? ' class="chyba"' : ''}>${k}</li>`).join('');
  if (el._html === html) return;
  el._html = html;
  el.innerHTML = html;
}

// Překreslí SVG tak, aby se animace kreslení spustila znovu.
function ukazKresbu(el, svg) {
  if (el._svg === svg) return;
  el._svg = svg;
  el.innerHTML = svg;
}

// Tlačítka s příklady: <button data-hodnoty='{"a":3,"b":4}'>…</button>
function nastavPriklady(poPrikladu) {
  document.querySelectorAll('.priklady button').forEach((b) => b.addEventListener('click', () => {
    const h = JSON.parse(b.dataset.hodnoty);
    for (const [id, v] of Object.entries(h)) {
      const pole = $(id);
      if (pole) { pole.value = v; continue; }
      const radio = document.querySelector(`input[name="${id}"][value="${v}"]`);
      if (radio) radio.checked = true;
    }
    poPrikladu();
    document.querySelector('.result')?.scrollIntoView({ behavior: MALO_POHYBU ? 'auto' : 'smooth', block: 'start' });
  }));
}

// Vybraná hodnota přepínače (radio)
const vybrano = (jmeno) => document.querySelector(`input[name="${jmeno}"]:checked`)?.value;

// Rádio podle adresy (?tvar=kruh)
function radioZAdresy(jmeno) {
  const v = zAdresy(jmeno);
  const r = v && document.querySelector(`input[name="${jmeno}"][value="${CSS.escape(v)}"]`);
  if (r) r.checked = true;
}

// Konfety za skvělý výsledek 🎉
function konfety(kolik = 24) {
  if (MALO_POHYBU) return;
  const znaky = ['🎉', '⭐', '✨', '🎊', '💜'];
  for (let i = 0; i < kolik; i++) {
    const s = document.createElement('span');
    s.className = 'konfeta';
    s.textContent = znaky[i % znaky.length];
    s.style.left = Math.random() * 100 + 'vw';
    s.style.animationDelay = Math.random() * 0.4 + 's';
    s.style.animationDuration = 1.2 + Math.random() * 0.9 + 's';
    document.body.appendChild(s);
    setTimeout(() => s.remove(), 2600);
  }
}

// Vloží SVG do čtverce: body [[x,y],…] → měřítko a posun do viewBoxu šířka×výška
function prizpusob(body, sirka = 320, vyska = 210, okraj = 34) {
  const xs = body.map((b) => b[0]), ys = body.map((b) => b[1]);
  const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys);
  const m = Math.min((sirka - 2 * okraj) / (maxX - minX || 1), (vyska - 2 * okraj) / (maxY - minY || 1));
  const dx = (sirka - (maxX - minX) * m) / 2, dy = (vyska - (maxY - minY) * m) / 2;
  // y otočíme, aby kladné y šlo nahoru jako v matice
  return { m, bod: ([x, y]) => [dx + (x - minX) * m, vyska - (dy + (y - minY) * m)] };
}
