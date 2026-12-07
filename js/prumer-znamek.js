// =====================================================================
//  PRŮMĚR ZNÁMEK (s váhou, jako v Bakalářích)
// =====================================================================

// ---------- 1) VÝPOČET ----------
// znamky = [{ z: 1, v: 3 }, …]  (z = známka 1–5, v = váha)
function spocitejPrumer(znamky) {
  const soucet = znamky.reduce((s, x) => s + x.z * x.v, 0);
  const vahy = znamky.reduce((s, x) => s + x.v, 0);
  if (!vahy) return null;
  const prumer = soucet / vahy;
  // Zaokrouhlení jako obvykle na vysvědčení (x,5 a víc = horší známka)
  const naVysvedceni = Math.min(5, Math.floor(prumer + 0.5));
  // Kolik jedniček s váhou w potřebuju, aby průměr klesl pod hranici lepší známky
  const kolikJednicek = (w) => {
    if (naVysvedceni === 1) return null;
    const hranice = naVysvedceni - 0.5; // musí být POD touto hodnotou
    // (soucet + n·w) / (vahy + n·w) < hranice  →  n > (soucet − hranice·vahy) / (w·(hranice − 1))
    const n = Math.floor((soucet - hranice * vahy) / (w * (hranice - 1))) + 1;
    return { n: Math.max(1, n), hranice, lepsi: naVysvedceni - 1 };
  };
  // Co udělá jedna pětka s váhou w
  const sPetkou = (w) => (soucet + 5 * w) / (vahy + w);
  return { soucet, vahy, prumer, naVysvedceni, kolikJednicek, sPetkou };
}

// ---------- 2) STRÁNKA ----------
let znamky = [];
const SLOVY = ['', 'jednička', 'dvojka', 'trojka', 'čtyřka', 'pětka'];
const MNOZNE = (n) => (n === 1 ? 'jedničku' : n < 5 ? 'jedničky' : 'jedniček');

function prekresli(oslavit = false) {
  $('seznam').innerHTML = znamky.length
    ? znamky.map((x, i) => `<button type="button" class="z${x.z}" data-i="${i}" aria-label="Smazat ${SLOVY[x.z]} s váhou ${x.v}">${x.z}<small>×${x.v}</small></button>`).join('')
    : '<span class="prazdno">Zatím žádné známky 👆</span>';

  const v = spocitejPrumer(znamky);
  ulozDoAdresy({ z: znamky.map((x) => `${x.z}x${x.v}`).join('-') || null });

  if (!v) {
    $('prumer').textContent = '–'; $('prumer')._hodnota = NaN;
    $('vysvedceni').textContent = 'Přidej aspoň jednu známku.';
    $('jezdec').style.left = '0%';
    $('rada').hidden = true;
    ukazPostup($('postup'), ['Klikni na známky nahoře a já ti ukážu celý výpočet.']);
    return;
  }

  animujCislo($('prumer'), v.prumer, (n) => cz(n, 2));
  $('vysvedceni').innerHTML = `Na vysvědčení to vypadá na <strong>${v.naVysvedceni} (${SLOVY[v.naVysvedceni]})</strong>`;
  $('jezdec').style.left = ((v.prumer - 1) / 4) * 100 + '%';

  // Rada: kolik jedniček na lepší známku + varování před pětkou
  const w = Number(vybrano('vaha'));
  const j = v.kolikJednicek(w);
  let rada = j
    ? `🚀 Na <strong>${j.lepsi}</strong> (průměr pod ${cz(j.hranice, 1)}) potřebuješ ještě <strong>${j.n}× ${MNOZNE(j.n)}</strong> s váhou ${w}.`
    : '🏆 Jsi za jedna! Tak držet.';
  const petka = v.sPetkou(w);
  if (Math.floor(petka + 0.5) > v.naVysvedceni) {
    rada += `<br>⚠️ Pozor: jedna pětka s váhou ${w} by tě stáhla na <strong>${cz(petka, 2)}</strong>.`;
  }
  $('rada').innerHTML = rada;
  $('rada').hidden = false;

  const soucin = znamky.map((x) => (x.v === 1 ? `${x.z}` : `${x.z}×${x.v}`)).join(' + ');
  const vahy = znamky.map((x) => x.v).join(' + ');
  const jenJednicky = znamky.every((x) => x.v === 1);
  ukazPostup($('postup'), jenJednicky
    ? [
        `Sečti známky: ${soucin} = <b>${v.soucet}</b>`,
        `Spočítej je: máš <b>${znamky.length}</b> ${znamky.length === 1 ? 'známku' : znamky.length < 5 ? 'známky' : 'známek'}`,
        `Vyděl: ${v.soucet} : ${znamky.length} = <b>${cz(v.prumer, 2)}</b>`,
      ]
    : [
        `Vynásob každou známku její váhou a sečti: ${soucin} = <b>${v.soucet}</b>`,
        `Sečti váhy: ${vahy} = <b>${v.vahy}</b>`,
        `Vyděl: ${v.soucet} : ${v.vahy} = <b>${cz(v.prumer, 2)}</b>`,
      ]);

  if (oslavit && v.prumer < 1.5 && znamky.length >= 2) konfety();
}

// ---------- 3) UDÁLOSTI ----------
// Známky z adresy: ?z=1x3-2x1
(zAdresy('z') || '').split('-').forEach((t) => {
  const [z, v] = t.split('x').map(Number);
  if (z >= 1 && z <= 5 && v >= 1 && v <= 10) znamky.push({ z, v });
});

$('tlacitka').addEventListener('click', (e) => {
  const b = e.target.closest('[data-z]');
  if (!b || znamky.length >= 60) return;
  znamky.push({ z: Number(b.dataset.z), v: Number(vybrano('vaha')) });
  prekresli(b.dataset.z === '1');
});
$('seznam').addEventListener('click', (e) => {
  const b = e.target.closest('[data-i]');
  if (!b) return;
  znamky.splice(Number(b.dataset.i), 1);
  prekresli();
});
$('smazat').addEventListener('click', () => { znamky = []; prekresli(); });
document.querySelectorAll('input[name="vaha"]').forEach((r) => r.addEventListener('change', () => prekresli()));

nastavSdileni(() => {
  const v = spocitejPrumer(znamky);
  return v ? `📚 Můj průměr je ${cz(v.prumer, 2)}. Spočítej si svůj:` : 'Spočítej si průměr známek:';
});
prekresli();
