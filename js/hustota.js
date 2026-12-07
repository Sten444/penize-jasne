// Nastavení pro js/fyzika.js:  m = ρ · V  (hmotnost = hustota · objem)
const VZOREC = {
  X: { znak: 'm', nazev: 'hmotnost', jednotky: [['kg', 1], ['g', 0.001], ['t', 1000]] },
  A: { znak: 'ρ', nazev: 'hustota', jednotky: [['kg/m³', 1], ['g/cm³', 1000]] },
  B: { znak: 'V', nazev: 'objem', jednotky: [['m³', 1], ['dm³', 0.001], ['l', 0.001], ['cm³', 1e-6], ['ml', 1e-6]] },
  vychozi: { hledam: 'A', X: [540, 'g'], A: [2700, 'kg/m³'], B: [200, 'cm³'], vysledek: 'kg/m³' },
};
