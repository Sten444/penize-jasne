// Nastavení pro js/fyzika.js:  s = v · t  (dráha = rychlost · čas)
const VZOREC = {
  X: { znak: 's', nazev: 'dráha', jednotky: [['m', 1], ['km', 1000], ['cm', 0.01]] },
  A: { znak: 'v', nazev: 'rychlost', jednotky: [['m/s', 1], ['km/h', 1 / 3.6]] },
  B: { znak: 't', nazev: 'čas', jednotky: [['s', 1], ['min', 60], ['h', 3600]] },
  vychozi: { hledam: 'A', X: [120, 'km'], A: [60, 'km/h'], B: [2, 'h'], vysledek: 'km/h' },
};
