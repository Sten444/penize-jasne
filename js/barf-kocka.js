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

// Složení podle modelu 80/10/10 (vnitřnosti = zhruba napůl játra a napůl ledviny/slezina)
const SLOZENI = { maso: 0.8, kosti: 0.1, vnitrnosti: 0.1 };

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
  `🐾 Moje kočka (${cislo('vaha').toLocaleString('cs-CZ')} kg) sní denně ${$('denne').textContent} BARFu. Spočítej si dávku pro svou kočku:`
);
prekresli();
