// =====================================================================
//  BARF KALKULAČKA PRO KOČKY
//  Dávky = % tělesné váhy denně. Hodnoty odpovídají běžným doporučením
//  pro syrovou stravu (dospělá 2–3 %, aktivní až 4 %, koťata 4–10 %).
// =====================================================================

// procento = výchozí hodnota, rozmezi = co uvádějí zdroje, krmeni = doporučený počet krmení
const DAVKY = {
  kote2:   { procento: 10,  rozmezi: [8, 10],   krmeni: 4, kote: true },
  kote4:   { procento: 8,   rozmezi: [6, 8],    krmeni: 4, kote: true },
  kote6:   { procento: 6,   rozmezi: [5, 6],    krmeni: 3, kote: true },
  kote9:   { procento: 4.5, rozmezi: [4, 5],    krmeni: 3, kote: true },
  // dospělé kočky podle aktivity
  klidna:   { procento: 2.5, rozmezi: [2, 2.5], krmeni: 2 },
  normalni: { procento: 3,   rozmezi: [2.5, 3], krmeni: 2 },
  aktivni:  { procento: 3.5, rozmezi: [3, 4],   krmeni: 2 },
  // úprava podle cíle (jen dospělé)
  zhubnout: { procento: 2,   rozmezi: [1.5, 2], krmeni: 2 },
};

// Složení podle modelu 80/10/5/5
const SLOZENI = { maso: 0.8, kosti: 0.1, jatra: 0.05, organy: 0.05 };

// ---------- 1) VÝPOČET ----------
function spocitejBarf(vahaKg, vek, aktivita, cil) {
  let d;
  if (DAVKY[vek]?.kote) d = DAVKY[vek];
  else if (cil === 'zhubnout') d = DAVKY.zhubnout;
  else {
    // senior: o stupeň klidnější než zvolená aktivita
    const a = vek === 'senior' && aktivita !== 'klidna' ? (aktivita === 'aktivni' ? 'normalni' : 'klidna') : aktivita;
    d = { ...DAVKY[a] };
    if (cil === 'pribrat') d = { ...d, procento: d.procento + 0.5, rozmezi: [d.rozmezi[0] + 0.5, d.rozmezi[1] + 0.5] };
  }

  const gramy = (procento) => (vahaKg * 1000 * procento) / 100;
  const denne = gramy(d.procento);
  return {
    procento: d.procento,
    denne,
    od: gramy(d.rozmezi[0]),
    do: gramy(d.rozmezi[1]),
    krmeni: d.krmeni,
    kote: !!d.kote,
    slozeni: Object.fromEntries(Object.entries(SLOZENI).map(([k, podil]) => [k, denne * podil])),
  };
}

// ---------- UKÁZKOVÝ TÝDEN OD CHOVATELE ----------
// Každá surovina: z čeho se skládá (m = svalovina, k = kost, j = játra, o = jiné vnitřnosti).
// Podíl kosti v křídlech a krcích je přibližný (zdroje uvádí křídla ~40–46 %, krky ~25–36 %).
const SUROVINY = {
  kurSval:  { nazev: 'kuřecí svalovina', m: 1 },
  krutSval: { nazev: 'krůtí svalovina', m: 1 },
  hovezi:   { nazev: 'hovězí svalovina', m: 1 },
  exotika:  { nazev: 'zpestření z barfshopu (pštros, žabí stehýnka…)', m: 1 },
  srdicka:  { nazev: 'kuřecí srdíčka', m: 1 },
  zaludky:  { nazev: 'kuřecí žaludky', m: 1 },
  kridla:   { nazev: 'kuřecí křídla', m: 0.55, k: 0.45 },
  krky:     { nazev: 'kuřecí krky', m: 0.65, k: 0.35 },
  kurata:   { nazev: 'jednodenní kuřátka (celá kořist)', m: 0.8, k: 0.1, j: 0.05, o: 0.05 },
  jatra:    { nazev: 'drůbeží játra', j: 1 },
  droby:    { nazev: 'králičí droby (mix)', o: 1 },
};

// Čísla = % denní dávky (ráno + večer = 100). Gramy se dopočítají podle váhy kočky.
const TYDEN = [
  { den: 'Pondělí', rano: [['kurSval', 50]], vecer: [['kridla', 50]] },
  { den: 'Úterý',   rano: [['krutSval', 40], ['jatra', 10]], vecer: [['srdicka', 25], ['kurSval', 25]] },
  { den: 'Středa',  rano: [['krky', 40], ['kurSval', 10]], vecer: [['krutSval', 35], ['droby', 15]] },
  { den: 'Čtvrtek', rano: [['kurata', 50]], vecer: [['zaludky', 20], ['krutSval', 30]] },
  { den: 'Pátek',   rano: [['kridla', 50]], vecer: [['kurSval', 40], ['jatra', 10]] },
  { den: 'Sobota',  rano: [['hovezi', 35], ['droby', 15]], vecer: [['krutSval', 25], ['srdicka', 25]] },
  { den: 'Neděle',  rano: [['exotika', 50]], vecer: [['krky', 30], ['jatra', 10], ['kurSval', 10]] },
];

// Skutečný poměr týdne (ať text na stránce vždy odpovídá datům výše)
function pomerTydne() {
  const s = { m: 0, k: 0, j: 0, o: 0 };
  let celkem = 0;
  for (const d of TYDEN) for (const [id, podil] of [...d.rano, ...d.vecer]) {
    celkem += podil;
    for (const k of Object.keys(s)) s[k] += podil * (SUROVINY[id][k] || 0);
  }
  return Object.fromEntries(Object.entries(s).map(([k, v]) => [k, (v / celkem) * 100]));
}

// ---------- 2) STRÁNKA ----------
const g =(n) => (n >= 1000 ? (n / 1000).toLocaleString('cs-CZ', { maximumFractionDigits: 2 }) + ' kg' : Math.round(n) + ' g');
const vybrane = (jmeno) => document.querySelector(`input[name="${jmeno}"]:checked`).value;
let krmeniRucne = false; // uživatel si počet krmení vybral sám → nepřepisovat

function prekresli() {
  const vaha = Math.min(15, cislo('vaha'));
  const vek = $('vek').value;
  const dni = Math.max(1, Math.min(60, Math.round(cislo('dni')) || 1));
  const v = spocitejBarf(vaha, vek, vybrane('aktivita'), vybrane('cil'));

  // Koťata: aktivita a cíl se nepoužívají, váha = aktuální
  $('proDospele').hidden = v.kote;
  $('vahaLabel').textContent = !v.kote && vybrane('cil') === 'zhubnout' ? 'Ideální váha kočky' : 'Váha kočky';
  if (!krmeniRucne) $('krmeni').value = String(v.krmeni);
  const krmeni = Number($('krmeni').value);

  $('denne').textContent = g(v.denne);
  $('detail').textContent = vaha > 0
    ? `${v.procento.toLocaleString('cs-CZ')} % váhy · rozmezí ${g(v.od)}–${g(v.do)} · ${krmeni}× denně po ${g(v.denne / krmeni)}`
    : 'Zadej váhu kočky';

  $('barMaso').style.width = SLOZENI.maso * 100 + '%';
  $('barKosti').style.width = SLOZENI.kosti * 100 + '%';
  $('barJatra').style.width = SLOZENI.jatra * 100 + '%';
  $('barOrgany').style.width = SLOZENI.organy * 100 + '%';

  $('hlavickaDavka').textContent = `Na ${dni} ${dni === 1 ? 'den' : dni < 5 ? 'dny' : 'dní'}`;
  for (const [klic, id] of [['maso', 'Maso'], ['kosti', 'Kosti'], ['jatra', 'Jatra'], ['organy', 'Organy']]) {
    $('d' + id).textContent = g(v.slozeni[klic]);
    $('t' + id).textContent = g(v.slozeni[klic] * dni);
  }
  $('dCelkem').textContent = g(v.denne);
  $('tCelkem').textContent = g(v.denne * dni);

  vykresliTyden(v.denne);

  ulozDoAdresy({
    vaha, vek, dni,
    aktivita: vybrane('aktivita'), cil: vybrane('cil'),
    krmeni: krmeniRucne ? krmeni : null,
  });
}

function vykresliTyden(denne) {
  const porce = (polozky) => polozky
    .map(([id, podil]) => `<li><b>${Math.round((denne * podil) / 100)} g</b> ${SUROVINY[id].nazev}</li>`)
    .join('');
  $('tyden').innerHTML = TYDEN.map((d) => `
    <div class="day">
      <h3>${d.den}</h3>
      <p class="meal-time">Ráno</p><ul>${porce(d.rano)}</ul>
      <p class="meal-time">Večer</p><ul>${porce(d.vecer)}</ul>
    </div>`).join('');
}

// Poměr týdne se vypíše jednou (nezávisí na váze)
const pomer = pomerTydne();
const pct = (n) => n.toLocaleString('cs-CZ', { maximumFractionDigits: 1 }) + ' %';
$('pomerTydne').textContent =
  `svalovina ${pct(pomer.m)} · kosti ${pct(pomer.k)} · játra ${pct(pomer.j)} · jiné vnitřnosti ${pct(pomer.o)}`;

// ---------- 3) UDÁLOSTI ----------
naplnZAdresy(['vaha', 'vek', 'dni']);
['aktivita', 'cil'].forEach((jmeno) => {
  const z = zAdresy(jmeno);
  const radio = z && document.querySelector(`input[name="${jmeno}"][value="${CSS.escape(z)}"]`);
  if (radio) radio.checked = true;
});
if (zAdresy('krmeni') && $('krmeni').querySelector(`option[value="${CSS.escape(zAdresy('krmeni'))}"]`)) {
  $('krmeni').value = zAdresy('krmeni');
  krmeniRucne = true;
}

['vaha', 'dni'].forEach((id) => $(id).addEventListener('input', prekresli));
$('vek').addEventListener('change', () => { krmeniRucne = false; prekresli(); });
$('krmeni').addEventListener('change', () => { krmeniRucne = true; prekresli(); });
document.querySelectorAll('input[type="radio"]').forEach((r) => r.addEventListener('change', prekresli));

nastavSdileni(() =>
  `🐾 Moje kočka (${cislo('vaha').toLocaleString('cs-CZ')} kg) sní denně ${$('denne').textContent} BARFu. Spočítej si dávku pro svou kočku:`
);
prekresli();
