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
  tre: {   // vista 3D (3d.html): disegno che imita il paesaggio; solo le quote vengono dai dati, il resto e' illustrativo
    accento: 1.5,                       // quanto si alzano i rilievi da vicino (1 = proporzioni vere)
    sole: { direzione: 265, altezza: 21 },
    terra: { suolo: [164, 142, 108], sabbia: [204, 180, 140], ocra: [178, 142, 98], verde: [108, 122, 66], bosco: [58, 84, 44],
             roccia: [138, 116, 98], rocciaScura: [82, 66, 62], ghiaia: [224, 210, 182], neve: [242, 245, 250], riva: [212, 196, 158] },
    luce: { ombra: [.43, .48, .63], sole: [1.42, 1.24, .98] },
    foschia: { vicina: [146, 170, 214], colore: [196, 214, 242], zenit: [72, 112, 190] },
    acqua: { fondo: [22, 56, 98], medio: [34, 92, 128], riva: [72, 156, 156] },
  },
};
