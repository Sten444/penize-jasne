// =====================================================================
//  PŘEVODY JEDNOTEK (s převodními schody)
// =====================================================================

// ---------- 1) VÝPOČET ----------
// k = kolik základních jednotek je 1 jednotka; s = číslo schodu (stejný schod = stejná velikost, např. l a dm³)
const VELICINY = {
  delka: { vychozi: ['m', 'cm'], jednotky: [
    ['mm', 0.001, 0], ['cm', 0.01, 1], ['dm', 0.1, 2], ['m', 1, 3], ['km', 1000, 4]] },
  hmotnost: { vychozi: ['kg', 'dkg'], jednotky: [
    ['mg', 0.001, 0], ['g', 1, 1], ['dkg', 10, 2], ['kg', 1000, 3], ['q', 1e5, 4], ['t', 1e6, 5]] },
  objem: { vychozi: ['l', 'ml'], jednotky: [
    ['mm³', 0.001, 0], ['ml', 1, 1], ['cm³', 1, 1], ['cl', 10, 2], ['dl', 100, 3], ['l', 1000, 4], ['dm³', 1000, 4], ['hl', 1e5, 5], ['m³', 1e6, 6]] },
  obsah: { vychozi: ['m²', 'cm²'], jednotky: [
    ['mm²', 1e-6, 0], ['cm²', 1e-4, 1], ['dm²', 0.01, 2], ['m²', 1, 3], ['a', 100, 4], ['ha', 1e4, 5], ['km²', 1e6, 6]] },
  cas: { vychozi: ['h', 'min'], jednotky: [
    ['s', 1, 0], ['min', 60, 1], ['h', 3600, 2], ['den', 86400, 3], ['týden', 604800, 4]] },
};

const presne = (n) => Number(n.toPrecision(12)); // pryč s chybami typu 0.30000000000000004

function preved(velicina, hodnota, z, na) {
  const J = Object.fromEntries(VELICINY[velicina].jednotky.map(([n, k, s]) => [n, { k, s }]));
  const pomer = presne(J[z].k / J[na].k);
  // obracene = pomer naopak, počítaný zvlášť (1 / 0,016666… by dalo 59,9999…)
  return { vysledek: presne(hodnota * pomer), pomer, obracene: presne(J[na].k / J[z].k), odSchodu: J[z].s, doSchodu: J[na].s };
}

// ---------- 2) STRÁNKA ----------
const f = (n) => cz(n, 10);
const jeMocninaDeseti = (n) => { const l = Math.log10(n); return Math.abs(l - Math.round(l)) < 1e-9; };

function naplnSelecty(velicina, z, na) {
  const moznosti = VELICINY[velicina].jednotky.map(([n]) => `<option>${n}</option>`).join('');
  $('z').innerHTML = moznosti; $('na').innerHTML = moznosti;
  const [vz, vna] = VELICINY[velicina].vychozi;
  $('z').value = z || vz; $('na').value = na || vna;
}

function prekresli() {
  const velicina = vybrano('velicina'), z = $('z').value, na = $('na').value;
  const hodnota = cisloZ('hodnota');
  ulozDoAdresy({ velicina, hodnota: $('hodnota').value, z, na });
  $('vysledekLabel').textContent = `${Number.isFinite(hodnota) ? f(hodnota) : '?'} ${z} =`;

  // Schody: jeden schod na číslo s (sloučené jednotky jako „l = dm³“)
  const schody = [];
  for (const [n, , s] of VELICINY[velicina].jednotky) (schody[s] ||= []).push(n);
  const r = preved(velicina, hodnota, z, na);
  const [od, po] = [Math.min(r.odSchodu, r.doSchodu), Math.max(r.odSchodu, r.doSchodu)];
  $('schody').innerHTML = schody.map((jm, s) => {
    const trida = s === r.odSchodu ? 'start' : s === r.doSchodu ? 'cil' : s > od && s < po ? 'na-ceste' : '';
    return `<div class="schod ${trida}" style="--v:${s}">${jm.join(' = ')}</div>`;
  }).join('');

  if (!Number.isFinite(hodnota)) {
    $('vysledek').textContent = '🤔'; $('vysledek')._hodnota = NaN;
    ukazPostup($('postup'), ['Zadej číslo, které chceš převést.'], true);
    $('tabulka').innerHTML = '';
    return;
  }
  ukazVysledek($('vysledek'), `${f(r.vysledek)} ${na}`);

  const kroky = [];
  if (r.pomer === 1) kroky.push(`${z} a ${na} jsou stejně velké jednotky, číslo se nemění.`);
  else {
    const dolu = r.pomer > 1;
    const cislo = dolu ? r.pomer : r.obracene;
    kroky.push(`1 ${dolu ? z : na} = <b>${f(cislo)} ${dolu ? na : z}</b>`);
    kroky.push(dolu
      ? `Jdeš z větší jednotky na menší (dolů po schodech) → <b>násobíš ${f(cislo)}</b>`
      : `Jdeš z menší jednotky na větší (nahoru po schodech) → <b>dělíš ${f(cislo)}</b>`);
    if (jeMocninaDeseti(cislo)) {
      const mist = Math.round(Math.log10(cislo));
      kroky.push(`Fígl: posuň desetinnou čárku o <b>${mist} ${mist === 1 ? 'místo' : mist < 5 ? 'místa' : 'míst'} ${dolu ? 'doprava' : 'doleva'}</b>`);
    }
    kroky.push(`${f(hodnota)} ${dolu ? '·' : ':'} ${f(cislo)} = <b>${f(r.vysledek)} ${na}</b>`);
  }
  if (velicina === 'cas' && na === 'h' && !Number.isInteger(r.vysledek)) {
    const h = Math.floor(r.vysledek), min = presne((r.vysledek - h) * 60);
    kroky.push(`Pro hodiny: ${f(r.vysledek)} h = <b>${h} h ${f(min)} min</b>`);
  }
  ukazPostup($('postup'), kroky);

  $('tabulka').innerHTML = '<thead><tr><td>Všechny jednotky</td><td></td></tr></thead><tbody>' +
    VELICINY[velicina].jednotky.map(([n]) => `<tr><td>${n}</td><td>${f(preved(velicina, hodnota, z, n).vysledek)}</td></tr>`).join('') +
    '</tbody>';
}

// ---------- 3) UDÁLOSTI ----------
radioZAdresy('velicina');
naplnZAdresy(['hodnota']);
{
  const jm = VELICINY[vybrano('velicina')].jednotky.map(([n]) => n);
  naplnSelecty(vybrano('velicina'), jm.includes(zAdresy('z')) && zAdresy('z'), jm.includes(zAdresy('na')) && zAdresy('na'));
}
document.querySelectorAll('input[name="velicina"]').forEach((r) => r.addEventListener('change', () => { naplnSelecty(vybrano('velicina')); prekresli(); }));
['z', 'na'].forEach((id) => $(id).addEventListener('change', prekresli));
$('hodnota').addEventListener('input', prekresli);
nastavSdileni(() => `🪜 ${$('vysledekLabel').textContent} ${$('vysledek').textContent}. Převeď si jednotky s postupem:`);
prekresli();
