# BibleBeta

## Storia: personaggi

`Bibbia/storia/data/people.json` si rigenera con `tools/build_people.py` (vedi l'intestazione dello script per l'uso).
L'elenco dei 142 personaggi, con nomi italiani, epoche, ruoli, riassunti e date, è scritto a mano in `tools/people_curated.py`.

**Licenza dei dati.** Parentele, numero di versetti e prima menzione vengono da
[Theographic Bible Metadata](https://github.com/robertrouse/theographic-bible-metadata), licenza
[CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). `people.json` ne è un adattamento e resta sotto la stessa licenza
(il file porta la dicitura nel campo `fonte`, e il piede della pagina Storia cita la fonte). Theographic a sua volta cita fonti proprie:
vedi la sua [bibliografia](https://github.com/robertrouse/theographic-bible-metadata/blob/master/docs/data-source-bibliography.md).

Le date di nascita e morte di Theographic **non** sono usate: seguono la cronologia di Ussher e di F. N. Jones, diversa dalle ipotesi a confronto mostrate per gli eventi.
