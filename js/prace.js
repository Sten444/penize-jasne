// Nastavení pro js/fyzika.js:  W = F · s  (práce = síla · dráha)
const VZOREC = {
  X: { znak: 'W', nazev: 'práce', jednotky: [['J', 1], ['kJ', 1000], ['MJ', 1e6]] },
  A: { znak: 'F', nazev: 'síla', jednotky: [['N', 1], ['kN', 1000]] },
  B: { znak: 's', nazev: 'dráha', jednotky: [['m', 1], ['cm', 0.01], ['km', 1000]] },
  vychozi: { hledam: 'X', X: [1, 'kJ'], A: [500, 'N'], B: [3, 'm'], vysledek: 'J' },
};
