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
  tre: {   // vista 3D del lago di Galilea (3d.html): illustrativa, solo le quote vengono dai dati
    accento: 1.9,                       // quanto si alzano i rilievi (1 = proporzioni vere)
    sole: { direzione: 255, altezza: 20 },
    terra: { base: [156, 134, 84], verde: [90, 110, 50], secco: [188, 160, 108], roccia: [134, 110, 90], neve: [240, 243, 248], riva: [202, 182, 130] },
    luce: { ombra: [.40, .46, .58], sole: [1.62, 1.32, .94] },
    foschia: { colore: [205, 212, 222], inizio: 12, distanza: 90 },   // chilometri
    acqua: { fondo: [30, 66, 88], riva: [62, 128, 122] },
  },
};
