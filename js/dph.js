// =====================================================================
//  KALKULAČKA DPH
// =====================================================================

// ---------- 1) VÝPOČET ----------
// smer: 'bez' = zadaná cena je bez DPH, 's' = zadaná cena je včetně DPH
function spocitejDph(castka, sazbaProcent, smer) {
  const sazba = sazbaProcent / 100;
  const naHalere = (n) => Math.round(n * 100) / 100;

  if (smer === 'bez') {
    const dph = naHalere(castka * sazba);
    return { zaklad: castka, dph, celkem: naHalere(castka + dph) };
  }
  // Z ceny s DPH: DPH = cena × sazba / (1 + sazba)
  const dph = naHalere((castka * sazba) / (1 + sazba));
  return { zaklad: naHalere(castka - dph), dph, celkem: castka };
}

// ---------- 2) STRÁNKA ----------
const vybrane = (jmeno) => document.querySelector(`input[name="${jmeno}"]:checked`).value;

function prekresli() {
  const smer = vybrane('smer');
  const sazba = Number(vybrane('sazba'));
  const v = spocitejDph(cislo('castka'), sazba, smer);
  ulozDoAdresy({ castka: cislo('castka'), sazba, smer });

  $('castkaLabel').textContent = smer === 'bez' ? 'Cena bez DPH' : 'Cena s DPH';
  $('vysledekLabel').textContent = smer === 'bez' ? 'Cena s DPH' : 'Cena bez DPH';
  $('vysledek').textContent = kc(smer === 'bez' ? v.celkem : v.zaklad, 2);

  $('rZaklad').textContent = kc(v.zaklad, 2);
  $('rSazba').textContent = `(${sazba} %)`;
  $('rDph').textContent = kc(v.dph, 2);
  $('rCelkem').textContent = kc(v.celkem, 2);
}

// ---------- 3) UDÁLOSTI ----------
naplnZAdresy(['castka']);
['smer', 'sazba'].forEach((jmeno) => {
  const z = zAdresy(jmeno);
  const radio = z && document.querySelector(`input[name="${jmeno}"][value="${CSS.escape(z)}"]`);
  if (radio) radio.checked = true;
});

$('castka').addEventListener('input', prekresli);
document.querySelectorAll('input[type="radio"]').forEach((r) => r.addEventListener('change', prekresli));
nastavSdileni(() => `DPH z ${kc(cislo('castka'), 2)} je ${$('rDph').textContent}.`);
prekresli();
