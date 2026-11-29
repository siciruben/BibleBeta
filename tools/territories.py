#!/usr/bin/env python3
"""
Genera i territori storici schematici della mappa (Bibbia/mappa/data/territories.json).

Per ogni epoca biblica con confini significativi c'e' uno o piu' "fotogrammi": un
insieme di poligoni (regni, imperi, province) con il loro stato ad una data approssimata.

PROVENIENZA E LICENZA
    I poligoni sono disegnati a mano per questo progetto (vertici lon/lat scritti qui sotto)
    e NON derivano da dataset o atlanti di terzi: nessuna licenza esterna da rispettare.
    Sono volutamente schematici: i confini antichi erano fluidi e spesso discussi, e
    l'interfaccia lo dichiara. I poligoni sono ritagliati sulla terraferma al momento del
    disegno, quindi sul lato mare possono sconfinare liberamente.

CONTROLLI
    CHECKS elenca luoghi (coordinate prese da places.json, OpenBible CC BY 4.0) che devono
    cadere dentro un dato territorio, o fuori da esso, in un dato fotogramma. Lo script
    si ferma se un controllo fallisce: serve a scoprire errori di disegno.

Uso:
    python3 tools/territories.py
"""
import json
from pathlib import Path

DATA = Path(__file__).resolve().parent.parent / "Bibbia" / "mappa" / "data"

# indici di colore (tavolozza REGION_HUES dell'app): 0 terracotta, 1 verde, 2 blu, 3 viola,
# 4 ocra, 5 cremisi, 6 verde acqua, 7 bruno
H_ISRAELE, H_GIUDA, H_FILISTIA, H_FENICIA, H_ARAM, H_AMMON, H_MOAB, H_EDOM, H_EGITTO = 0, 4, 2, 6, 3, 7, 1, 5, 7
H_ASSIRIA, H_BABILONIA, H_PERSIA, H_MEDIA, H_LIDIA, H_ELAM = 5, 3, 2, 1, 4, 6


def T(n, h, c, l=None, p=1):
    """territorio: nome, colore, vertici, posizione etichetta, precisione (1 approssimato, 2 discreto)"""
    return {"n": n, "h": h, "c": c, "l": l, "p": p}


# ----------------------------------------------------------------------------- forme condivise
EGITTO = [(25.0, 31.7), (33.9, 31.2), (34.1, 30.4), (35.0, 29.55), (35.0, 28.0), (34.0, 24.0), (25.0, 24.0)]

FILISTIA = [(34.15, 31.30), (34.40, 31.28), (34.70, 31.45), (34.78, 31.57), (34.95, 31.72),
            (34.92, 31.90), (34.55, 31.98), (34.10, 31.60)]

FENICIA = [(34.90, 33.05), (35.10, 33.08), (35.55, 33.42), (35.75, 33.80), (35.95, 34.30),
           (36.05, 34.85), (35.50, 35.00), (34.90, 34.50)]

EDOM = [(35.60, 30.92), (36.30, 30.90), (36.30, 30.30), (35.90, 29.60), (35.10, 29.55),
        (35.05, 29.95), (35.25, 30.45), (35.50, 30.80)]

# ----------------------------------------------------------------------------- regno unito (ca. 960 a.C.)
ISRAELE_A = [(35.10, 33.08), (35.55, 33.42), (36.10, 33.28), (36.45, 32.85), (36.55, 32.40),
             (36.40, 32.40), (36.10, 32.20), (35.85, 32.10), (35.85, 31.52), (35.58, 31.52),
             (35.50, 31.10), (35.25, 30.90), (34.60, 30.80), (34.25, 30.95), (34.30, 31.29),
             (34.40, 31.28), (34.70, 31.45), (34.78, 31.57), (34.95, 31.72), (34.92, 31.90),
             (34.55, 31.98), (34.50, 33.00)]
ARAM_A = [(35.55, 33.42), (35.75, 33.80), (36.10, 34.50), (37.00, 34.60), (37.40, 33.80),
          (37.10, 32.90), (36.45, 32.85), (36.10, 33.28)]
AMMON_A = [(35.85, 32.10), (36.10, 32.20), (36.40, 32.40), (36.80, 32.10), (36.45, 31.60),
           (36.10, 31.45), (35.85, 31.52)]
MOAB_A = [(35.58, 31.52), (35.85, 31.52), (36.10, 31.45), (36.30, 31.40), (36.30, 30.90),
          (35.60, 30.92), (35.50, 31.10)]

# ----------------------------------------------------------------------------- regni divisi (ca. 850 a.C.)
ISRAELE_B = [(35.10, 33.08), (35.55, 33.42), (36.00, 33.25), (36.30, 32.85), (36.40, 32.40),
             (36.10, 32.20), (35.85, 32.10), (35.85, 31.82), (35.55, 31.82), (35.05, 31.82),
             (34.93, 31.90), (34.55, 31.98), (34.50, 33.00)]
GIUDA_B = [(34.93, 31.90), (35.05, 31.82), (35.55, 31.82), (35.55, 31.52), (35.50, 31.10),
           (35.25, 30.90), (34.60, 30.80), (34.25, 30.95), (34.30, 31.29), (34.40, 31.28),
           (34.70, 31.45), (34.78, 31.57), (34.95, 31.72)]
ARAM_B = [(35.55, 33.42), (35.75, 33.80), (36.10, 34.50), (37.00, 34.60), (37.40, 33.80),
          (37.10, 32.90), (36.30, 32.85), (36.00, 33.25)]
AMMON_B = [(35.85, 32.10), (36.10, 32.20), (36.40, 32.40), (36.80, 32.10), (36.45, 31.60),
           (36.10, 31.45), (35.85, 31.82)]
MOAB_B = [(35.55, 31.82), (35.85, 31.82), (36.10, 31.45), (36.30, 31.40), (36.30, 30.90),
          (35.60, 30.92), (35.50, 31.10), (35.55, 31.52)]
ASSIRIA_850 = [(39.0, 37.2), (41.0, 37.6), (43.5, 37.4), (44.8, 36.8), (45.0, 35.0), (44.0, 34.0),
               (42.5, 34.2), (41.0, 35.0), (39.5, 35.8)]

# ----------------------------------------------------------------------------- Assiria (ca. 700 a.C.)
GIUDA_700 = [(35.05, 31.82), (35.55, 31.82), (35.55, 31.52), (35.50, 31.10), (35.25, 30.90),
             (34.75, 30.95), (34.80, 31.35), (35.00, 31.55)]
ASSIRIA_700 = [(34.93, 31.90), (35.05, 31.82), (35.55, 31.82), (35.85, 31.82), (35.85, 32.10),
               (36.10, 32.20), (36.40, 32.40), (36.80, 32.10), (38.5, 32.4), (40.5, 32.0),
               (43.0, 31.2), (44.5, 30.3), (47.0, 29.9), (48.3, 30.2), (48.0, 31.5), (47.2, 32.6),
               (46.6, 34.0), (46.0, 35.5), (45.2, 36.8), (44.5, 37.3), (42.5, 37.4), (40.5, 37.4),
               (38.0, 37.2), (36.3, 36.9), (36.0, 36.0), (35.5, 35.0), (34.50, 33.00), (34.55, 31.98),
               (34.92, 31.90)]
ELAM = [(47.2, 32.6), (48.0, 31.5), (48.3, 30.2), (50.5, 29.5), (52.5, 29.0), (53.5, 30.5),
        (51.0, 32.0), (49.5, 33.5), (47.8, 33.8)]

# ----------------------------------------------------------------------------- Babilonia (ca. 590 a.C.)
BABILONIA_590 = [(33.9, 31.2), (34.1, 30.4), (35.0, 29.55), (36.3, 29.8), (37.5, 30.6), (39.5, 31.5),
                 (41.0, 31.6), (43.0, 31.2), (44.5, 30.3), (47.0, 29.9), (48.3, 30.2), (48.0, 31.5),
                 (47.2, 32.6), (46.6, 34.0), (46.0, 35.5), (45.2, 36.8), (44.5, 37.3), (42.5, 37.4),
                 (40.5, 37.4), (38.0, 37.2), (36.3, 36.9), (36.0, 36.0), (35.5, 35.0), (34.5, 33.0),
                 (34.0, 31.5)]
MEDIA_590 = [(35.0, 41.8), (41.0, 41.5), (45.0, 41.5), (48.5, 41.0), (50.0, 38.5), (53.5, 37.0),
             (56.0, 36.5), (57.5, 34.0), (55.0, 31.5), (52.5, 29.5), (51.5, 28.0), (49.5, 29.8),
             (48.3, 30.2), (48.0, 31.5), (47.2, 32.6), (46.6, 34.0), (46.0, 35.5), (45.2, 36.8),
             (44.5, 37.3), (42.5, 37.4), (40.5, 37.4), (38.0, 37.2), (36.3, 36.9), (35.0, 37.5),
             (35.0, 38.0)]
LIDIA_590 = [(25.8, 40.3), (29.0, 41.2), (33.0, 41.6), (35.0, 41.8), (35.0, 38.0), (34.0, 36.4),
             (30.0, 36.0), (26.5, 36.3)]

# ----------------------------------------------------------------------------- periodo persiano (ca. 500 a.C.)
PERSIA_500 = [(25.0, 24.0), (34.0, 24.0), (35.0, 28.0), (35.0, 29.55), (37.0, 30.5), (39.5, 31.0),
              (43.0, 30.5), (47.0, 29.9), (48.5, 29.5), (50.5, 27.6), (53.5, 26.8), (56.5, 26.2),
              (57.5, 25.0), (60.0, 24.8), (63.0, 24.9), (66.5, 24.8), (68.5, 24.0), (72.0, 24.5),
              (72.0, 34.5), (70.0, 36.5), (68.5, 38.0), (69.5, 40.5), (67.0, 42.0), (64.0, 43.5),
              (60.5, 43.5), (58.0, 42.5), (55.0, 41.5), (53.5, 40.0), (53.5, 37.5), (50.5, 37.0),
              (49.0, 38.5), (48.5, 41.5), (45.0, 41.5), (41.5, 41.7), (38.0, 41.2), (34.0, 42.0),
              (31.0, 41.3), (28.5, 41.3), (26.0, 40.3), (26.0, 38.5), (27.5, 36.5), (30.0, 36.2),
              (33.0, 36.2), (35.0, 36.8), (36.0, 36.0), (34.5, 33.0), (33.9, 31.3), (30.0, 31.5),
              (25.0, 31.8), (21.0, 33.0), (21.0, 28.0)]
TRANSEUFRATENE = [(34.0, 31.25), (35.0, 29.55), (37.0, 30.5), (38.5, 32.0), (40.5, 34.0), (40.8, 36.5),
                  (38.5, 37.3), (36.3, 36.9), (35.5, 36.7), (33.0, 36.3), (31.5, 35.5), (31.5, 34.0),
                  (33.0, 32.5)]
YEHUD = [(35.00, 31.95), (35.50, 31.95), (35.50, 31.45), (35.05, 31.40), (34.95, 31.70)]
SAMARIA_P = [(34.95, 32.60), (35.55, 32.60), (35.50, 31.95), (35.00, 31.95), (34.85, 32.20)]

# ----------------------------------------------------------------------------- epoca di Gesu' (ca. 30 d.C.)
GIUDEA_30 = [(34.50, 32.60), (35.25, 32.55), (35.55, 32.45), (35.55, 31.45), (35.45, 31.10),
             (35.25, 30.95), (34.60, 30.95), (34.30, 31.30)]
GALILEA_30 = [(35.10, 33.05), (35.62, 33.18), (35.66, 32.80), (35.58, 32.50), (35.25, 32.55),
              (34.95, 32.60), (34.80, 32.95)]
PEREA_30 = [(35.57, 32.45), (36.02, 32.40), (35.98, 31.60), (35.60, 31.50), (35.52, 31.85)]
FILIPPO_30 = [(35.62, 33.30), (36.10, 33.30), (36.45, 32.90), (36.50, 32.45), (36.05, 32.40),
              (35.60, 32.55), (35.66, 32.85)]
SIRIA_30 = [(34.95, 33.00), (35.10, 33.05), (35.62, 33.18), (35.62, 33.30), (36.10, 33.30),
            (36.45, 32.90), (38.5, 32.8), (40.5, 34.3), (40.5, 36.8), (37.5, 37.2), (36.2, 36.9),
            (35.3, 36.5), (34.8, 36.5), (34.5, 34.0)]
NABATEA_30 = [(35.58, 31.47), (35.98, 31.60), (37.2, 31.2), (38.0, 29.8), (36.5, 28.5), (34.9, 28.8),
              (34.9, 29.55), (35.05, 29.95), (35.25, 30.45), (35.45, 30.9), (35.50, 31.15)]

# ----------------------------------------------------------------------------- Chiesa apostolica (ca. 60 d.C.)
GIUDEA_60 = [(34.50, 32.60), (34.80, 32.95), (35.10, 33.05), (35.62, 33.18), (35.66, 32.80),
             (36.02, 32.45), (35.98, 31.60), (35.60, 31.47), (35.45, 31.10), (35.25, 30.95),
             (34.60, 30.95), (34.30, 31.30)]
ASIA_60 = [(26.0, 40.2), (28.5, 40.3), (30.0, 39.5), (30.2, 38.0), (30.0, 36.9), (27.5, 36.3), (26.0, 37.0)]
BITINIA_60 = [(27.5, 41.1), (31.0, 41.3), (35.5, 42.0), (39.5, 41.0), (39.0, 40.4), (35.5, 40.0),
              (33.0, 39.9), (30.5, 40.0), (28.5, 40.3)]
GALAZIA_60 = [(30.5, 40.0), (33.0, 39.9), (35.2, 40.0), (35.2, 37.3), (33.5, 36.4), (32.6, 36.9),
              (31.0, 37.3), (30.2, 38.0)]
PANFILIA_60 = [(28.8, 36.3), (30.2, 37.2), (31.5, 37.2), (32.5, 36.6), (31.0, 35.9), (29.5, 35.9)]
CAPPADOCIA_60 = [(35.2, 39.8), (38.5, 40.0), (39.8, 38.5), (38.0, 37.3), (36.0, 37.3), (35.2, 38.5)]
CIPRO_60 = [(32.2, 34.5), (34.7, 34.5), (34.7, 35.8), (32.2, 35.8)]
MACEDONIA_60 = [(20.0, 40.0), (20.6, 41.8), (22.5, 42.0), (24.7, 41.8), (24.7, 40.8), (23.8, 40.0),
                (22.5, 39.7), (21.0, 39.7)]
ACAIA_60 = [(19.0, 39.7), (22.5, 39.6), (24.2, 39.6), (24.6, 38.0), (24.0, 36.3), (22.0, 35.8), (19.0, 36.5)]
CRETA_60 = [(23.4, 34.8), (26.4, 34.8), (26.4, 35.7), (23.4, 35.7)]
SIRIA_60 = [(34.95, 33.00), (35.10, 33.05), (35.62, 33.18), (36.10, 33.30), (36.45, 32.90),
            (38.5, 32.8), (40.5, 34.3), (40.5, 36.8), (37.5, 37.2), (36.2, 36.9), (35.0, 37.3),
            (34.0, 36.8), (34.5, 34.0)]


FRAMES = [
    dict(id="unito-960", era="regno-unito", t="Regno unito", y="ca. 960 a.C.",
         z=[T("Israele", H_ISRAELE, ISRAELE_A, (35.75, 32.55), 2), T("Filistia", H_FILISTIA, FILISTIA, (34.55, 31.62)),
            T("Fenicia", H_FENICIA, FENICIA, (35.55, 33.95)), T("Aram", H_ARAM, ARAM_A, (36.6, 33.9)),
            T("Ammon", H_AMMON, AMMON_A, (36.35, 31.95)), T("Moab", H_MOAB, MOAB_A, (35.95, 31.1)),
            T("Edom", H_EDOM, EDOM, (35.75, 30.1)), T("Egitto", H_EGITTO, EGITTO, (30.5, 27.5))]),
    dict(id="divisi-850", era="regni-divisi", t="Israele e Giuda", y="ca. 850 a.C.",
         z=[T("Israele", H_ISRAELE, ISRAELE_B, (35.65, 32.6), 2), T("Giuda", H_GIUDA, GIUDA_B, (35.0, 31.2), 2),
            T("Filistia", H_FILISTIA, FILISTIA, (34.55, 31.62)), T("Fenicia", H_FENICIA, FENICIA, (35.55, 33.95)),
            T("Aram", H_ARAM, ARAM_B, (36.6, 33.9)), T("Ammon", H_AMMON, AMMON_B, (36.35, 31.95)),
            T("Moab", H_MOAB, MOAB_B, (35.95, 31.1)), T("Edom", H_EDOM, EDOM, (35.75, 30.1)),
            T("Egitto", H_EGITTO, EGITTO, (30.5, 27.5)), T("Assiria", H_ASSIRIA, ASSIRIA_850, (42.0, 36.1))]),
    dict(id="assiria-700", era="assiria-babilonia", t="L'impero assiro", y="ca. 700 a.C.",
         z=[T("Assiria", H_ASSIRIA, ASSIRIA_700, (41.5, 34.6)), T("Giuda", H_GIUDA, GIUDA_700, (35.1, 31.2), 2),
            T("Filistia", H_FILISTIA, FILISTIA, (34.55, 31.62)), T("Ammon", H_AMMON, AMMON_B, (36.35, 31.95)),
            T("Moab", H_MOAB, MOAB_B, (35.95, 31.1)), T("Edom", H_EDOM, EDOM, (35.75, 30.1)),
            T("Egitto", H_EGITTO, EGITTO, (30.5, 27.5)), T("Elam", H_ELAM, ELAM, (50.5, 31.2))]),
    dict(id="babilonia-590", era="assiria-babilonia", t="L'impero babilonese", y="ca. 590 a.C.",
         z=[T("Babilonia", H_BABILONIA, BABILONIA_590, (41.5, 34.4)), T("Egitto", H_EGITTO, EGITTO, (30.5, 27.5)),
            T("Media", H_MEDIA, MEDIA_590, (49.5, 36.5)), T("Lidia", H_LIDIA, LIDIA_590, (30.5, 39.2))]),
    dict(id="persia-500", era="persiano", t="L'impero persiano", y="ca. 500 a.C.",
         z=[T("Persia", H_PERSIA, PERSIA_500, (55.0, 34.0)),
            T("Transeufratene", H_BABILONIA, TRANSEUFRATENE, (37.4, 33.4)),
            T("Samaria", H_ISRAELE, SAMARIA_P, (35.2, 32.35), 2), T("Yehud", H_GIUDA, YEHUD, (35.25, 31.6), 2)]),
    dict(id="roma-30", era="gesu", t="La Palestina romana", y="ca. 30 d.C.",
         z=[T("Giudea", H_ISRAELE, GIUDEA_30, (35.0, 31.5), 2), T("Galilea", H_GIUDA, GALILEA_30, (35.35, 32.85), 2),
            T("Perea", H_FENICIA, PEREA_30, (35.8, 32.0), 2), T("Iturea", H_MOAB, FILIPPO_30, (36.05, 32.95), 2),
            T("Siria", H_ARAM, SIRIA_30, (38.0, 35.0)), T("Nabatea", H_EDOM, NABATEA_30, (36.5, 30.2)),
            T("Egitto", H_EGITTO, EGITTO, (30.5, 27.5))]),
    dict(id="roma-60", era="chiesa", t="Le province romane", y="ca. 60 d.C.",
         z=[T("Giudea", H_ISRAELE, GIUDEA_60, (35.0, 31.4), 2), T("Siria", H_ARAM, SIRIA_60, (38.0, 35.2)),
            T("Cipro", H_MOAB, CIPRO_60, (33.3, 35.0), 2), T("Asia", H_LIDIA, ASIA_60, (28.2, 38.8)),
            T("Bitinia e Ponto", H_PERSIA, BITINIA_60, (34.0, 41.0)), T("Galazia", H_ASSIRIA, GALAZIA_60, (33.2, 38.6)),
            T("Panfilia e Licia", H_FENICIA, PANFILIA_60, (30.6, 36.6), 2),
            T("Cappadocia", H_BABILONIA, CAPPADOCIA_60, (37.0, 38.8)),
            T("Macedonia", H_ISRAELE, MACEDONIA_60, (22.4, 41.0), 2), T("Acaia", H_PERSIA, ACAIA_60, (22.0, 38.4), 2),
            T("Creta", H_EGITTO, CRETA_60, (24.9, 35.2), 2), T("Egitto", H_EGITTO, EGITTO, (30.5, 27.5)),
            T("Nabatea", H_EDOM, NABATEA_30, (36.5, 30.2))]),
]

# (fotogramma, territorio, luogo, deve_essere_dentro)
CHECKS = [
    ("unito-960", "Israele", "Gerusalemme", True), ("unito-960", "Israele", "Dan", True),
    ("unito-960", "Israele", "Beer-Sceba", True), ("unito-960", "Filistia", "Gaza", True),
    ("unito-960", "Filistia", "Asdod", True), ("unito-960", "Filistia", "Gat", True),
    ("unito-960", "Filistia", "Ioppe", False), ("unito-960", "Fenicia", "Tiro", True),
    ("unito-960", "Fenicia", "Sidone", True), ("unito-960", "Aram", "Damasco", True),
    ("unito-960", "Ammon", "Rabba", True), ("unito-960", "Moab", "Dibon", True),
    ("unito-960", "Edom", "Bosra", True),
    ("divisi-850", "Giuda", "Gerusalemme", True), ("divisi-850", "Giuda", "Ebron", True),
    ("divisi-850", "Giuda", "Lachis", True), ("divisi-850", "Giuda", "Betel", False),
    ("divisi-850", "Israele", "Betel", True), ("divisi-850", "Israele", "Samaria", True),
    ("divisi-850", "Israele", "Gerico", True), ("divisi-850", "Israele", "Dan", True),
    ("divisi-850", "Filistia", "Gaza", True), ("divisi-850", "Aram", "Damasco", True),
    ("divisi-850", "Moab", "Dibon", True), ("divisi-850", "Moab", "Chesbon", True),
    ("divisi-850", "Ammon", "Rabba", True),
    ("assiria-700", "Assiria", "Ninive", True), ("assiria-700", "Assiria", "Samaria", True),
    ("assiria-700", "Assiria", "Damasco", True), ("assiria-700", "Assiria", "Babilonia", True),
    ("assiria-700", "Assiria", "Carchemis", True), ("assiria-700", "Assiria", "Gerusalemme", False),
    ("assiria-700", "Giuda", "Gerusalemme", True), ("assiria-700", "Elam", "Susa", True),
    ("assiria-700", "Assiria", "Susa", False),
    ("babilonia-590", "Babilonia", "Gerusalemme", True), ("babilonia-590", "Babilonia", "Babilonia", True),
    ("babilonia-590", "Babilonia", "Ninive", True), ("babilonia-590", "Babilonia", "Gaza", True),
    ("babilonia-590", "Egitto", "Gerusalemme", False), ("babilonia-590", "Lidia", "Sardi", True),
    ("babilonia-590", "Media", "Ecbatana", True),
    ("persia-500", "Persia", "Susa", True), ("persia-500", "Persia", "Babilonia", True),
    ("persia-500", "Persia", "Efeso", True), ("persia-500", "Persia", "Atene", False),
    ("persia-500", "Persia", "Tessalonica", False), ("persia-500", "Transeufratene", "Gerusalemme", True),
    ("persia-500", "Transeufratene", "Damasco", True), ("persia-500", "Transeufratene", "Babilonia", False),
    ("persia-500", "Yehud", "Gerusalemme", True), ("persia-500", "Yehud", "Betlemme", True),
    ("persia-500", "Samaria", "Samaria", True),
    ("roma-30", "Giudea", "Gerusalemme", True), ("roma-30", "Giudea", "Betlemme", True),
    ("roma-30", "Galilea", "Nazaret", True), ("roma-30", "Galilea", "Cana", True),
    ("roma-30", "Iturea", "Cesarea di Filippo", True), ("roma-30", "Perea", "Betania oltre il Giordano", True),
    ("roma-30", "Giudea", "Nazaret", False),
    ("roma-60", "Asia", "Efeso", True), ("roma-60", "Galazia", "Iconio", True),
    ("roma-60", "Galazia", "Listra", True), ("roma-60", "Galazia", "Antiochia di Pisidia", True),
    ("roma-60", "Macedonia", "Tessalonica", True), ("roma-60", "Macedonia", "Filippi", True),
    ("roma-60", "Acaia", "Corinto", True), ("roma-60", "Acaia", "Atene", True),
    ("roma-60", "Siria", "Antiochia di Siria", True), ("roma-60", "Siria", "Tarso", True),
    ("roma-60", "Giudea", "Gerusalemme", True), ("roma-60", "Giudea", "Cesarea", True),
    ("roma-60", "Cipro", "Salamina", True), ("roma-60", "Asia", "Sardi", True),
]


def inside(pt, poly):
    x, y = pt
    ins = False
    n = len(poly)
    for i in range(n):
        x1, y1 = poly[i]
        x2, y2 = poly[(i + 1) % n]
        if (y1 > y) != (y2 > y) and x < (x2 - x1) * (y - y1) / (y2 - y1) + x1:
            ins = not ins
    return ins


def main():
    places = json.loads((DATA / "places.json").read_text(encoding="utf-8"))["places"]
    coord = {}
    for p in places:
        if p.get("ll"):
            coord.setdefault(p["n"], p["ll"])

    bad = 0
    by = {f["id"]: {t["n"]: t for t in f["z"]} for f in FRAMES}
    for fid, terr, place, want in CHECKS:
        poly = by[fid][terr]["c"]
        if place not in coord:
            print(f"?? luogo non trovato: {place}")
            bad += 1
            continue
        got = inside(tuple(coord[place]), poly)
        if got != want:
            bad += 1
            print(f"ERRORE {fid}: {place} {'dovrebbe stare dentro' if want else 'dovrebbe stare fuori da'} {terr}")
    if bad:
        raise SystemExit(f"{bad} controlli falliti")

    out = {"v": 1, "frames": []}
    for f in FRAMES:
        out["frames"].append({
            "id": f["id"], "era": f["era"], "t": f["t"], "y": f["y"],
            "z": [{"n": t["n"], "h": t["h"], "p": t["p"], "l": list(t["l"]) if t["l"] else None,
                   "c": [[round(x, 2), round(y, 2)] for x, y in t["c"]]} for t in f["z"]],
        })
    (DATA / "territories.json").write_text(json.dumps(out, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print(f"{len(FRAMES)} fotogrammi, {sum(len(f['z']) for f in FRAMES)} territori, {len(CHECKS)} controlli superati")


if __name__ == "__main__":
    main()
