// =====================================================================
//  ROZCESTNÍK: vyhledávání kalkulaček na hlavní stránce
// =====================================================================

// „Čistá Mzda“ → „cista mzda“: hledání funguje s diakritikou i bez.
const normalizuj = (text) => text.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

const dlazdice = [...document.querySelectorAll('a.tile')];

function filtruj() {
  const slova = normalizuj($('hledat').value).split(/\s+/).filter(Boolean);

  dlazdice.forEach((t) => {
    const text = normalizuj(t.textContent + ' ' + (t.dataset.hledat || ''));
    t.hidden = !slova.every((s) => text.includes(s));
  });

  // Skryj kategorie bez výsledků (a dlaždici „Brzy přibude“ při hledání)
  document.querySelectorAll('.category').forEach((k) => {
    const viditelne = [...k.querySelectorAll('a.tile')].some((t) => !t.hidden);
    k.hidden = slova.length > 0 && !viditelne;
  });
  $('nic').hidden = !(slova.length && dlazdice.every((t) => t.hidden));
}

$('hledat').addEventListener('input', filtruj);
