/* Regole grafiche della mappa da vicino. Qui stanno colori, distanze e soglie di zoom:
   si possono ritoccare senza toccare il disegno (index.html). Distanze in pixel dello schermo.
   Sono effetti illustrativi: non rappresentano fondali, spiagge o vegetazione reali. */
'use strict';
window.STILE = {
  zoom: [9.2, 11.2],          // sotto il primo valore la mappa resta com'era; oltre il secondo lo stile e' pieno
  curve: true,                // coste, laghi e rive antiche morbide invece che a spigoli
  mare: {
    sfumatura: 48,            // distanza dalla riva a cui si arriva al colore del largo
    onde: [[8, .26], [16, .15], [26, .08]],   // [distanza dalla riva, intensita']
    spessoreOnda: 1.6,
  },
  riva: { sabbia: 7, forzaSabbia: .85, schiuma: 2.6, forzaSchiuma: .75, linea: 1.1 },
  terra: { grana: .5, rilievoVicino: .7, coloriVicino: .65 },   // le ultime due: quanto restano da vicino (1 = come da lontano)
  temi: {   // [colore, quanto pesa sul colore base del tema]
    light:     { riva: ['#9bd9ce', .55], largo: ['#3d7896', .26], sabbia: '#eeddb0', schiuma: '#ffffff', onda: '#ffffff', linea: '#6f8f86' },
    pergamena: { riva: ['#cfe2cc', .60], largo: ['#557f82', .35], sabbia: '#ead7a6', schiuma: '#fbf5e3', onda: '#fbf5e3', linea: '#8a7650' },
    dark:      { riva: ['#3f8188', .60], largo: ['#0d2230', .25], sabbia: '#6d6448', schiuma: '#6f969d', onda: '#8fc0ca', linea: '#8fb0a8' },
  },
  tre: {   // vista 3D: stile ispirato al modello del Tempio di OpenBible.info; proporzioni vere
    accento: 1,                         // 1 = proporzioni vere
    sole: { direzione: 230, altezza: 34 },
    // colori del terreno e della vegetazione da OpenBible.info 3D-Temple-Mount (MIT, vedi LICENZA-openbible.txt)
    terra: { suolo: [147, 134, 112], sabbia: [193, 176, 150], ocra: [166, 152, 129], verde: [114, 109, 84], bosco: [74, 79, 52],
             roccia: [190, 181, 161], rocciaScura: [146, 140, 126], ghiaia: [210, 200, 178], neve: [242, 244, 246], riva: [204, 188, 162] },
    luce: { ombra: [.42, .48, .62], sole: [1.45, 1.28, 1.0] },
    foschia: { vicina: [160, 180, 204], colore: [196, 208, 222], zenit: [86, 128, 184] },
    acqua: { fondo: [16, 44, 70], medio: [30, 70, 100], riva: [66, 124, 128] },
  },
};
