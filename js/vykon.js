// Nastavení pro js/fyzika.js:  W = P · t  (práce = výkon · čas)
const VZOREC = {
  X: { znak: 'W', nazev: 'práce', jednotky: [['J', 1], ['kJ', 1000], ['MJ', 1e6], ['kWh', 3.6e6]] },
  A: { znak: 'P', nazev: 'výkon', jednotky: [['W', 1], ['kW', 1000]] },
  B: { znak: 't', nazev: 'čas', jednotky: [['s', 1], ['min', 60], ['h', 3600]] },
  vychozi: { hledam: 'A', X: [6, 'kJ'], A: [100, 'W'], B: [1, 'min'], vysledek: 'W' },
};
