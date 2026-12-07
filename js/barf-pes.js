// =====================================================================
//  BARF KALKULAČKA PRO PSY
//  Dávky = % tělesné váhy denně. Běžná doporučení pro syrovou stravu:
//  dospělý 2–3 %, sportovní až 4 %, štěňata 4–10 % podle věku.
// =====================================================================

// procento = výchozí hodnota, rozmezi = co uvádějí zdroje, krmeni = doporučený počet krmení
const DAVKY = {
  stene2: { procento: 9,   rozmezi: [8, 10], krmeni: 4, stene: true },
  stene4: { procento: 7,   rozmezi: [6, 8],  krmeni: 3, stene: true },
  stene6: { procento: 5,   rozmezi: [4, 6],  krmeni: 3, stene: true },
  stene9: { procento: 3.5, rozmezi: [3, 4],  krmeni: 2, stene: true },
  // dospělí psi podle aktivity
  klidny:   { procento: 2,   rozmezi: [2, 2.5], krmeni: 2 },
  normalni: { procento: 2.5, rozmezi: [2, 3],   krmeni: 2 },
  aktivni:  { procento: 3.5, rozmezi: [3, 4],   krmeni: 2 },
  // úprava podle cíle (jen dospělí)
  zhubnout: { procento: 1.75, rozmezi: [1.5, 2], krmeni: 2 },
};

// Složení podle modelu 80/10/10 (vnitřnosti = zhruba napůl játra a napůl ledviny/slezina)
const SLOZENI = { maso: 0.8, kosti: 0.1, vnitrnosti: 0.1 };

// ---------- 1) VÝPOČET ----------
function spocitejBarfPes(vahaKg, vek, aktivita, cil) {
  let d;
  if (DAVKY[vek]?.stene) d = DAVKY[vek];
  else if (cil === 'zhubnout') d = DAVKY.zhubnout;
  else {
    // senior: o stupeň klidnější než zvolená aktivita
    const a = vek === 'senior' && aktivita !== 'klidny' ? (aktivita === 'aktivni' ? 'normalni' : 'klidny') : aktivita;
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
    stene: !!d.stene,
    slozeni: Object.fromEntries(Object.entries(SLOZENI).map(([k, podil]) => [k, denne * podil])),
  };
}

// ---------- 2) STRÁNKA ----------
const g = (n) => (n >= 1000 ? (n / 1000).toLocaleString('cs-CZ', { maximumFractionDigits: 2 }) + ' kg' : Math.round(n) + ' g');
const vybrane = (jmeno) => document.querySelector(`input[name="${jmeno}"]:checked`).value;
let krmeniRucne = false; // uživatel si počet krmení vybral sám → nepřepisovat

function prekresli() {
  const vaha = Math.min(100, cislo('vaha'));
  const vek = $('vek').value;
  const dni = Math.max(1, Math.min(60, Math.round(cislo('dni')) || 1));
  const v = spocitejBarfPes(vaha, vek, vybrane('aktivita'), vybrane('cil'));

  // Štěňata: aktivita a cíl se nepoužívají, váha = aktuální
  $('proDospele').hidden = v.stene;
  $('vahaLabel').textContent = !v.stene && vybrane('cil') === 'zhubnout' ? 'Ideální váha psa' : 'Váha psa';
  if (!krmeniRucne) $('krmeni').value = String(v.krmeni);
  const krmeni = Number($('krmeni').value);

  $('denne').textContent = g(v.denne);
  $('detail').textContent = vaha > 0
    ? `${v.procento.toLocaleString('cs-CZ')} % váhy · rozmezí ${g(v.od)}–${g(v.do)} · ${krmeni}× denně po ${g(v.denne / krmeni)}`
    : 'Zadej váhu psa';

  $('barMaso').style.width = SLOZENI.maso * 100 + '%';
  $('barKosti').style.width = SLOZENI.kosti * 100 + '%';
  $('barVnitrnosti').style.width = SLOZENI.vnitrnosti * 100 + '%';

  $('hlavickaDavka').textContent = `Na ${dni} ${dni === 1 ? 'den' : dni < 5 ? 'dny' : 'dní'}`;
  for (const [klic, id] of [['maso', 'Maso'], ['kosti', 'Kosti'], ['vnitrnosti', 'Vnitrnosti']]) {
    $('d' + id).textContent = g(v.slozeni[klic]);
    $('t' + id).textContent = g(v.slozeni[klic] * dni);
  }
  $('dCelkem').textContent = g(v.denne);
  $('tCelkem').textContent = g(v.denne * dni);

  ulozDoAdresy({
    vaha, vek, dni,
    aktivita: vybrane('aktivita'), cil: vybrane('cil'),
    krmeni: krmeniRucne ? krmeni : null,
  });
}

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
  `🐕 Můj pes (${cislo('vaha').toLocaleString('cs-CZ')} kg) sní denně ${$('denne').textContent} BARFu. Spočítej si dávku pro svého psa:`
);
prekresli();
