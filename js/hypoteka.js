// =====================================================================
//  HYPOTEČNÍ KALKULAČKA (anuitní splácení: každý měsíc stejná splátka)
// =====================================================================

// ---------- 1) VÝPOČET ----------
function spocitejHypoteku(castka, rocniUrokProcent, roky) {
  const n = Math.round(roky * 12);       // počet splátek
  const r = rocniUrokProcent / 100 / 12; // měsíční úrok jako desetinné číslo
  if (castka <= 0 || n <= 0) return null;

  // Bez úroku = prosté dělení; jinak vzorec pro anuitu.
  const splatka = r === 0 ? castka / n : (castka * r) / (1 - Math.pow(1 + r, -n));

  // Projdeme měsíc po měsíci a zapisujeme stav na konci každého roku.
  let zbyva = castka;
  let urokyRok = 0;
  const roky_ = [];
  for (let mesic = 1; mesic <= n; mesic++) {
    const urokMesic = zbyva * r;
    zbyva -= splatka - urokMesic;
    urokyRok += urokMesic;
    if (mesic % 12 === 0 || mesic === n) {
      roky_.push({ rok: Math.ceil(mesic / 12), uroky: urokyRok, zbyva: Math.max(0, zbyva) });
      urokyRok = 0;
    }
  }

  const celkem = splatka * n;
  return { splatka, celkem, uroky: celkem - castka, castka, roky: roky_ };
}

// ---------- 2) STRÁNKA ----------
function prekresli() {
  const castka = cislo('castka');
  const urok = cislo('urok');
  const roky = Math.min(40, cislo('roky'));
  const v = spocitejHypoteku(castka, urok, roky);

  ulozDoAdresy({ castka, urok, roky });
  if (!v) {
    $('splatka').textContent = '–';
    return;
  }

  $('splatka').textContent = kc(v.splatka);
  $('pomer').textContent = `Na úrocích zaplatíš ${Math.round((v.uroky / v.castka) * 100)} % z půjčené částky navíc`;

  $('barJistina').style.width = (v.castka / v.celkem) * 100 + '%';
  $('barUroky').style.width = (v.uroky / v.celkem) * 100 + '%';

  $('rJistina').textContent = kc(v.castka);
  $('rUroky').textContent = '+ ' + kc(v.uroky);
  $('rCelkem').textContent = kc(v.celkem);

  $('tabulkaLet').innerHTML = v.roky
    .map((r) => `<tr><td>${r.rok}.</td><td>${kc(r.uroky)}</td><td>${kc(r.zbyva)}</td></tr>`)
    .join('');
}

// ---------- 3) UDÁLOSTI ----------
naplnZAdresy(['castka', 'urok', 'roky']);
['castka', 'urok', 'roky'].forEach((id) => $(id).addEventListener('input', prekresli));
nastavSdileni(() => `Hypotéka ${kc(cislo('castka'))} = splátka ${$('splatka').textContent} měsíčně. Kolik splácíš ty?`);
prekresli();
