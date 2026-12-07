// =====================================================================
//  KALKULAČKA SPOŘENÍ (složené úročení, výnos připisovaný měsíčně)
// =====================================================================

// ---------- 1) VÝPOČET ----------
function spocitejSporeni(start, mesicne, rocniProcent, roky) {
  const r = rocniProcent / 100 / 12;
  let hodnota = start;
  let vlozeno = start;
  const prubeh = [];

  for (let mesic = 1; mesic <= roky * 12; mesic++) {
    hodnota = hodnota * (1 + r) + mesicne; // úrok z dosavadní částky + nový vklad
    vlozeno += mesicne;
    if (mesic % 12 === 0) prubeh.push({ rok: mesic / 12, vlozeno, hodnota });
  }
  return { hodnota, vlozeno, vynos: hodnota - vlozeno, prubeh };
}

// ---------- 2) STRÁNKA ----------
function prekresli() {
  const roky = Math.min(60, Math.round(cislo('roky')));
  const v = spocitejSporeni(cislo('start'), cislo('mesicne'), cislo('urok'), roky);
  ulozDoAdresy({ start: cislo('start'), mesicne: cislo('mesicne'), urok: cislo('urok'), roky });

  $('konec').textContent = kc(v.hodnota);
  $('pomer').textContent = v.vlozeno > 0
    ? `Z toho ${Math.round((v.vynos / v.hodnota) * 100)} % ti vydělaly samy peníze`
    : '';

  const celkem = Math.max(1, v.hodnota);
  $('barVklady').style.width = (v.vlozeno / celkem) * 100 + '%';
  $('barVynos').style.width = (v.vynos / celkem) * 100 + '%';

  $('rVklady').textContent = kc(v.vlozeno);
  $('rVynos').textContent = '+ ' + kc(v.vynos);
  $('rKonec').textContent = kc(v.hodnota);

  $('tabulkaLet').innerHTML = v.prubeh
    .map((r) => `<tr><td>${r.rok}.</td><td>${kc(r.vlozeno)}</td><td>${kc(r.hodnota)}</td></tr>`)
    .join('');
}

// ---------- 3) UDÁLOSTI ----------
const POLE = ['start', 'mesicne', 'urok', 'roky'];
naplnZAdresy(POLE);
POLE.forEach((id) => $(id).addEventListener('input', prekresli));
nastavSdileni(() =>
  `Když budu spořit ${kc(cislo('mesicne'))} měsíčně, za ${cislo('roky')} let budu mít ${$('konec').textContent}. Zkus to taky:`
);
prekresli();
