// Nastavení pro js/fyzika.js:  F = p · S  (síla = tlak · plocha)
const VZOREC = {
  X: { znak: 'F', nazev: 'síla', jednotky: [['N', 1], ['kN', 1000]] },
  A: { znak: 'p', nazev: 'tlak', jednotky: [['Pa', 1], ['hPa', 100], ['kPa', 1000], ['MPa', 1e6]] },
  B: { znak: 'S', nazev: 'plocha', jednotky: [['m²', 1], ['dm²', 0.01], ['cm²', 1e-4], ['mm²', 1e-6]] },
  vychozi: { hledam: 'A', X: [600, 'N'], A: [1, 'kPa'], B: [300, 'cm²'], vysledek: 'Pa' },
};
