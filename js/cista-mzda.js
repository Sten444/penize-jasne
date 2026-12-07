// =====================================================================
//  KALKULAČKA ČISTÉ MZDY
//  Každý rok se mění čísla níže (SAZBY). Samotný výpočet zůstává stejný.
//  Nová čísla vždy ověř na webu Finanční správy (financnisprava.cz).
// =====================================================================

const SAZBY = {
  rok: 2026,
  socialniZamestnanec: 0.071,    // 7,1 % (6,5 % důchodové + 0,6 % nemocenské)
  zdravotniZamestnanec: 0.045,   // 4,5 %
  socialniFirma: 0.248,          // 24,8 % platí zaměstnavatel
  zdravotniFirma: 0.09,          // 9 % platí zaměstnavatel
  dan: 0.15,                     // základní sazba daně
  danVysoka: 0.23,               // vyšší sazba nad hranicí
  hraniceVysokeDane: 146901,     // 3× průměrná mzda (48 967 Kč) měsíčně
  stropSocialni: 195868,         // max. vyměřovací základ za měsíc (2 350 416 / 12)
  slevaPoplatnik: 2570,          // sleva na poplatníka za měsíc
  slevyDeti: [1267, 1860, 2320], // 1. dítě, 2. dítě, 3. a další
  minimalniMzda: 22400,          // bonus na děti jen při příjmu aspoň 1/2 minimální mzdy
};

// ---------- 1) VÝPOČET: čistá funkce, jen počítá, nesahá na stránku ----------
function spocitejMzdu(hruba, maProhlaseni, pocetDeti) {
  const S = SAZBY;

  // Pojištění se zaokrouhluje na celé koruny nahoru.
  const socialni = Math.ceil(Math.min(hruba, S.stropSocialni) * S.socialniZamestnanec);
  const zdravotni = Math.ceil(hruba * S.zdravotniZamestnanec);

  // Základ daně = hrubá mzda zaokrouhlená na stovky nahoru (nad 100 Kč).
  const zaklad = hruba > 100 ? Math.ceil(hruba / 100) * 100 : Math.ceil(hruba);
  const nadHranici = Math.max(0, zaklad - S.hraniceVysokeDane);
  const danPredSlevami = Math.ceil((zaklad - nadHranici) * S.dan + nadHranici * S.danVysoka);

  // Slevy platí jen s podepsaným prohlášením.
  let slevaPoplatnik = 0;
  let slevaDeti = 0;
  if (maProhlaseni) {
    slevaPoplatnik = S.slevaPoplatnik;
    for (let i = 0; i < pocetDeti; i++) {
      slevaDeti += S.slevyDeti[Math.min(i, S.slevyDeti.length - 1)];
    }
  }

  // Sleva na poplatníka může daň snížit nanejvýš na nulu.
  const danPoPoplatnikovi = Math.max(0, danPredSlevami - slevaPoplatnik);
  // Sleva na děti jde i „do mínusu“ – to je daňový bonus (stát ti doplatí).
  const vysledek = danPoPoplatnikovi - slevaDeti;
  const dan = Math.max(0, vysledek);
  // Bonus (doplatek od státu) jen když vyděláš aspoň polovinu minimální mzdy.
  const bonus = hruba >= S.minimalniMzda / 2 ? Math.max(0, -vysledek) : 0;

  const cista = hruba - socialni - zdravotni - dan + bonus;
  const odvodyFirmy = Math.ceil(Math.min(hruba, S.stropSocialni) * S.socialniFirma)
                    + Math.ceil(hruba * S.zdravotniFirma);

  return {
    hruba, socialni, zdravotni, danPredSlevami,
    slevy: Math.min(danPredSlevami, slevaPoplatnik) + Math.min(slevaDeti, danPoPoplatnikovi),
    dan, bonus, cista,
    odvodyFirmy, nakladFirmy: hruba + odvodyFirmy,
  };
}

// ---------- 2) STRÁNKA: čte vstupy a vypisuje výsledky ----------
// $, kc, ulozDoAdresy, nastavSdileni jsou ve spolecne.js
let deti = 0;

function prekresli() {
  const hruba = Math.max(0, Number($('hruba').value) || 0);
  const r = spocitejMzdu(hruba, $('prohlaseni').checked, deti);

  $('cista').textContent = kc(r.cista);
  $('procento').textContent = hruba > 0
    ? `To je ${Math.round((r.cista / hruba) * 100)} % z hrubé mzdy`
    : '';

  // Barevný proužek: kolik jde tobě, na daň a na pojištění.
  const celkem = Math.max(1, hruba + r.bonus);
  $('barNet').style.width = (r.cista / celkem) * 100 + '%';
  $('barTax').style.width = (r.dan / celkem) * 100 + '%';
  $('barIns').style.width = ((r.socialni + r.zdravotni) / celkem) * 100 + '%';

  $('rHruba').textContent = kc(r.hruba);
  $('rSoc').textContent = '− ' + kc(r.socialni);
  $('rZdr').textContent = '− ' + kc(r.zdravotni);
  $('rDanHruba').textContent = '− ' + kc(r.danPredSlevami);
  $('rSlevy').textContent = '+ ' + kc(r.slevy);
  $('rowBonus').hidden = r.bonus === 0;
  $('rBonus').textContent = '+ ' + kc(r.bonus);
  $('rCista').textContent = kc(r.cista);
  $('rFirmaOdvody').textContent = kc(r.odvodyFirmy);
  $('rFirma').textContent = kc(r.nakladFirmy);

  // Hodnoty uložíme do adresy, aby šel výsledek sdílet odkazem.
  ulozDoAdresy({ mzda: hruba, deti, bezprohlaseni: $('prohlaseni').checked ? null : 1 });
}

// Při otevření sdíleného odkazu načteme hodnoty z adresy.
function nactiZAdresy() {
  const p = new URLSearchParams(location.search);
  if (p.has('mzda')) $('hruba').value = p.get('mzda');
  if (p.has('deti')) deti = Math.max(0, Math.min(10, parseInt(p.get('deti'), 10) || 0));
  if (p.has('bezprohlaseni')) $('prohlaseni').checked = false;
  $('deti').textContent = deti;
}

// ---------- 3) UDÁLOSTI: co se stane po kliknutí nebo psaní ----------
$('hruba').addEventListener('input', prekresli);
$('prohlaseni').addEventListener('change', prekresli);

document.querySelectorAll('[data-step]').forEach((btn) => {
  btn.addEventListener('click', () => {
    deti = Math.max(0, Math.min(10, deti + Number(btn.dataset.step)));
    $('deti').textContent = deti;
    prekresli();
  });
});

nastavSdileni(() =>
  `Z hrubé mzdy ${kc(cislo('hruba'))} mi zbyde ${$('cista').textContent}. Kolik zbyde tobě?`
);

nactiZAdresy();
prekresli();
