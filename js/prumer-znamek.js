// =====================================================================
//  PRŮMĚR ZNÁMEK (jednoduše; váhy jako v Bakalářích jen na přání)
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
  // Kolik jedniček s váhou w chybí, aby průměr klesl pod hranici lepší známky
  let chybi = null;
  if (naVysvedceni > 1) {
    const hranice = naVysvedceni - 0.5, w = 1;
    // (soucet + n·w) / (vahy + n·w) < hranice  →  n > (soucet − hranice·vahy) / (w·(hranice − 1))
    chybi = { n: Math.max(1, Math.floor((soucet - hranice * vahy) / (w * (hranice - 1))) + 1), lepsi: naVysvedceni - 1 };
  }
  return { soucet, vahy, prumer, naVysvedceni, chybi };
}

// ---------- 2) STRÁNKA ----------
let znamky = [];
const SLOVY = ['', 'jednička', 'dvojka', 'trojka', 'čtyřka', 'pětka'];
const jednicek = (n) => (n === 1 ? 'jednička' : n < 5 ? 'jedničky' : 'jedniček');
const sVahou = () => $('sVahou').checked;

function prekresli() {
  $('vahy').hidden = !sVahou();
  $('seznam').innerHTML = znamky.length
    ? znamky.map((x, i) => `<button type="button" data-i="${i}" aria-label="Smazat ${SLOVY[x.z]}">${x.z}${sVahou() ? `<sub>${x.v}</sub>` : ''}</button>`).join('')
    : '<span class="prazdno">Tady se objeví tvoje známky. Ťuknutím na známku ji smažeš.</span>';

  const v = spocitejPrumer(znamky);
  ulozDoAdresy({ z: znamky.map((x) => (x.v === 1 ? x.z : `${x.z}x${x.v}`)).join('-') || null });

  if (!v) {
    $('prumer').textContent = '–'; $('prumer')._hodnota = NaN;
    $('vysvedceni').textContent = 'Zatím žádné známky.';
    $('vypocet').textContent = '';
    $('razitko').innerHTML = '';
    return;
  }

  ukazVysledek($('prumer'), cz(v.prumer, 2));
  $('vysvedceni').innerHTML = `Na vysvědčení asi <b>${v.naVysvedceni}</b>` +
    (v.chybi ? ` · na <b>${v.chybi.lepsi}</b> ti chybí <b>${v.chybi.n} ${jednicek(v.chybi.n)}</b>` : '');

  // Výpočet na jeden řádek: (1·3 + 4 + 2) : 5 = 1,8
  const citatel = znamky.map((x) => (x.v === 1 ? x.z : `${x.z}·${x.v}`)).join(' + ');
  $('vypocet').textContent = `(${citatel}) : ${v.vahy} = ${cz(v.prumer, 2)}`;

  // Razítko od učitele za průměr do 1,5
  const vyborne = v.prumer < 1.5 && znamky.length >= 2;
  if (vyborne && !$('razitko').firstChild) $('razitko').innerHTML = '<span class="razitko">Výborně!</span>';
  if (!vyborne) $('razitko').innerHTML = '';
}

// ---------- 3) UDÁLOSTI ----------
// Známky z adresy: ?z=1-2x3-4  (bez „x“ = váha 1)
(zAdresy('z') || '').split('-').forEach((t) => {
  const [z, v = 1] = t.split('x').map(Number);
  if (z >= 1 && z <= 5 && v >= 1 && v <= 10) znamky.push({ z, v });
});
if (znamky.some((x) => x.v !== 1)) $('sVahou').checked = true;

$('tlacitka').addEventListener('click', (e) => {
  const b = e.target.closest('[data-z]');
  if (!b || znamky.length >= 60) return;
  znamky.push({ z: Number(b.dataset.z), v: sVahou() ? Number(vybrano('vaha')) : 1 });
  prekresli();
});
$('zpet').addEventListener('click', () => { znamky.pop(); prekresli(); });
$('seznam').addEventListener('click', (e) => {
  const b = e.target.closest('[data-i]');
  if (!b) return;
  znamky.splice(Number(b.dataset.i), 1);
  prekresli();
});
$('sVahou').addEventListener('change', () => {
  if (!sVahou()) znamky = znamky.map((x) => ({ ...x, v: 1 })); // bez vah = všechny stejně
  prekresli();
});

nastavSdileni(() => {
  const v = spocitejPrumer(znamky);
  return v ? `Můj průměr je ${cz(v.prumer, 2)}. Spočítej si svůj:` : 'Spočítej si průměr známek:';
});
prekresli();
