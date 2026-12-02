/* Fiche d’identité de chaque culture : nom botanique, famille, origine, usages, multiplication, conditions idéales.
   Conditions (température, pluie, pH, altitude) : base FAO EcoCrop (ecocrop.apps.fao.org), numéro de fiche dans « eco.ids ».
   Arbres : description suivant l’ICRAF Agroforestree Database et Useful Trees (fichier PDF dans « icraf ») quand l’espèce y figure.
   Fichier généré par outils/generer_reference.py (python3 outils/generer_reference.py) ; on peut aussi le modifier à la main, culture par culture. */
window.REFERENCE = {
 "laitue": {
  "sci": "Lactuca sativa",
  "fam": "Astéracées",
  "orig": "Bassin méditerranéen",
  "port": "Herbe annuelle en rosette",
  "util": "Feuilles crues, en salade",
  "multi": "Semis en pépinière puis repiquage, ou semis direct",
  "eco": {
   "ids": [
    1313
   ],
   "t": [
    12,
    21,
    5,
    30
   ],
   "p": [
    1100,
    1400
   ],
   "ph": [
    6,
    7
   ],
   "alt": 3000
  }
 },
 "chou_chinois": {
  "sci": "Brassica rapa subsp. pekinensis",
  "fam": "Brassicacées",
  "orig": "Chine",
  "port": "Herbe bisannuelle cultivée comme annuelle, en pomme allongée",
  "util": "Feuilles crues ou cuites",
  "multi": "Semis en pépinière puis repiquage, ou semis direct"
 },
 "packchoi": {
  "sci": "Brassica rapa subsp. chinensis",
  "fam": "Brassicacées",
  "orig": "Chine",
  "port": "Herbe bisannuelle cultivée comme annuelle, en rosette dressée",
  "util": "Feuilles et pétioles, crus ou cuits",
  "multi": "Semis direct ou en pépinière",
  "eco": {
   "ids": [
    3878
   ],
   "t": [
    20,
    25,
    10,
    32
   ],
   "p": [
    900,
    1400
   ],
   "ph": [
    5.5,
    7
   ],
   "alt": null
  }
 },
 "chou": {
  "sci": "Brassica oleracea var. capitata",
  "fam": "Brassicacées",
  "orig": "Europe de l’Ouest et du Sud",
  "port": "Herbe bisannuelle cultivée comme annuelle, en pomme",
  "util": "Pomme crue ou cuite",
  "multi": "Semis en pépinière puis repiquage",
  "eco": {
   "ids": [
    554
   ],
   "t": [
    15,
    24,
    7,
    32
   ],
   "p": [
    500,
    1000
   ],
   "ph": [
    6,
    7.5
   ],
   "alt": 2000
  }
 },
 "bredes": {
  "sci": "Amaranthus dubius",
  "fam": "Amaranthacées",
  "orig": "Amérique tropicale",
  "port": "Herbe annuelle dressée",
  "util": "Jeunes feuilles et tiges, cuites",
  "multi": "Semis direct (graines très fines) ou repiquage",
  "eco": {
   "ids": [
    2188
   ],
   "t": [
    22,
    30,
    12,
    45
   ],
   "p": [
    2100,
    2400
   ],
   "ph": [
    6,
    7.5
   ],
   "alt": 1200
  }
 },
 "cive": {
  "sci": "Allium schoenoprasum ou Allium fistulosum",
  "fam": "Amaryllidacées (alliacées)",
  "orig": "Eurasie pour la ciboulette, Asie de l’Est pour la ciboule",
  "port": "Herbe vivace en touffe, à feuilles creuses",
  "util": "Feuilles, crues ou cuites, en aromate",
  "multi": "Division de touffes, ou semis"
 },
 "persil": {
  "sci": "Petroselinum crispum",
  "fam": "Apiacées",
  "orig": "Bassin méditerranéen",
  "port": "Herbe bisannuelle, souvent cultivée comme annuelle",
  "util": "Feuilles, en aromate",
  "multi": "Semis direct (germination lente)",
  "eco": {
   "ids": [
    1661
   ],
   "t": [
    11,
    20,
    7,
    28
   ],
   "p": [
    900,
    1500
   ],
   "ph": [
    6,
    7.5
   ],
   "alt": 2400
  }
 },
 "tomate": {
  "sci": "Solanum lycopersicum",
  "fam": "Solanacées",
  "orig": "Andes d’Amérique du Sud",
  "port": "Herbe à tiges retombantes ou tuteurées, cultivée comme annuelle",
  "util": "Fruits, crus ou cuits",
  "multi": "Semis en pépinière puis repiquage",
  "eco": {
   "ids": [
    1379
   ],
   "t": [
    20,
    27,
    7,
    35
   ],
   "p": [
    600,
    1300
   ],
   "ph": [
    5.5,
    6.8
   ],
   "alt": 2400
  }
 },
 "concombre": {
  "sci": "Cucumis sativus",
  "fam": "Cucurbitacées",
  "orig": "Inde (pied de l’Himalaya)",
  "port": "Herbe grimpante annuelle",
  "util": "Fruits, crus ou cuits",
  "multi": "Semis direct ou en godets, sur treille",
  "eco": {
   "ids": [
    817
   ],
   "t": [
    18,
    32,
    6,
    38
   ],
   "p": [
    1000,
    1200
   ],
   "ph": [
    6,
    7.5
   ],
   "alt": 2000
  }
 },
 "concombre_long": {
  "sci": "Cucumis sativus",
  "fam": "Cucurbitacées",
  "orig": "Inde (pied de l’Himalaya)",
  "port": "Herbe grimpante annuelle",
  "util": "Fruits, crus ou cuits",
  "multi": "Semis direct ou en godets, sur treille",
  "eco": {
   "ids": [
    817
   ],
   "t": [
    18,
    32,
    6,
    38
   ],
   "p": [
    1000,
    1200
   ],
   "ph": [
    6,
    7.5
   ],
   "alt": 2000
  }
 },
 "concombre_piquant": {
  "sci": "Cucumis anguria",
  "fam": "Cucurbitacées",
  "orig": "Afrique tropicale",
  "port": "Herbe grimpante annuelle",
  "util": "Petits fruits épineux, crus, cuits ou au vinaigre",
  "multi": "Semis direct",
  "eco": {
   "ids": [
    5008
   ],
   "t": [
    21,
    28,
    8,
    32
   ],
   "p": [
    800,
    1000
   ],
   "ph": [
    6,
    7.5
   ],
   "alt": null
  }
 },
 "concombre_torchon": {
  "sci": "Luffa cylindrica",
  "fam": "Cucurbitacées",
  "orig": "Asie tropicale",
  "port": "Liane annuelle",
  "util": "Jeunes fruits cuits en légume, fruits mûrs séchés pour l’éponge végétale",
  "multi": "Semis direct ou en godets, sur treille",
  "eco": {
   "ids": [
    2475
   ],
   "t": [
    23,
    27,
    10,
    38
   ],
   "p": [
    1200,
    2000
   ],
   "ph": [
    5.5,
    6.5
   ],
   "alt": 1000
  }
 },
 "sorossi": {
  "sci": "Momordica charantia",
  "fam": "Cucurbitacées",
  "orig": "Asie tropicale",
  "port": "Liane annuelle",
  "util": "Fruits amers cuits, jeunes feuilles",
  "multi": "Semis direct ou en godets, sur treille",
  "eco": {
   "ids": [
    7795
   ],
   "t": [
    22,
    30,
    15,
    38
   ],
   "p": [
    2000,
    2500
   ],
   "ph": [
    6,
    6.5
   ],
   "alt": 1000
  }
 },
 "poivron": {
  "sci": "Capsicum annuum",
  "fam": "Solanacées",
  "orig": "Mexique et Amérique centrale",
  "port": "Arbuste herbacé, annuel (vivace sous les tropiques)",
  "util": "Fruits, crus ou cuits",
  "multi": "Semis en pépinière puis repiquage",
  "eco": {
   "ids": [
    618
   ],
   "t": [
    17,
    30,
    8,
    35
   ],
   "p": [
    600,
    1250
   ],
   "ph": [
    5.5,
    6.8
   ],
   "alt": 3000
  }
 },
 "aubergine": {
  "sci": "Solanum melongena",
  "fam": "Solanacées",
  "orig": "Asie du Sud (Inde)",
  "port": "Herbe dressée, annuelle",
  "util": "Fruits cuits",
  "multi": "Semis en pépinière puis repiquage",
  "eco": {
   "ids": [
    1965
   ],
   "t": [
    20,
    35,
    9,
    40
   ],
   "p": [
    1200,
    1600
   ],
   "ph": [
    5.5,
    6.8
   ],
   "alt": null
  }
 },
 "gombo": {
  "sci": "Abelmoschus esculentus",
  "fam": "Malvacées",
  "orig": "Afrique tropicale ou Asie du Sud-Est (origine discutée)",
  "port": "Herbe dressée de 2 à 4 m, annuelle",
  "util": "Jeunes fruits cuits, frits ou séchés",
  "multi": "Semis direct",
  "eco": {
   "ids": [
    289
   ],
   "t": [
    20,
    30,
    12,
    35
   ],
   "p": [
    600,
    1200
   ],
   "ph": [
    5.5,
    7
   ],
   "alt": 1000
  }
 },
 "oseille": {
  "sci": "Hibiscus sabdariffa",
  "fam": "Malvacées",
  "orig": "Afrique de l’Ouest tropicale",
  "port": "Herbe dressée, annuelle",
  "util": "Calices charnus pour la boisson et la confiture, feuilles cuites",
  "multi": "Semis direct ou en pépinière",
  "eco": {
   "ids": [
    1216
   ],
   "t": [
    16,
    32,
    10,
    36
   ],
   "p": [
    1000,
    3000
   ],
   "ph": [
    5.5,
    7.5
   ],
   "alt": 900
  }
 },
 "piment": {
  "sci": "Capsicum chinense ou C. frutescens",
  "fam": "Solanacées",
  "orig": "Amazonie",
  "port": "Arbuste herbacé vivace, cultivé comme annuel",
  "util": "Fruits très forts, frais, séchés ou en sauce",
  "multi": "Semis en pépinière puis repiquage",
  "eco": {
   "ids": [
    4178
   ],
   "t": [
    20,
    26,
    15,
    32
   ],
   "p": [
    600,
    1250
   ],
   "ph": [
    6,
    6.5
   ],
   "alt": null
  }
 },
 "piment_veg": {
  "sci": "Capsicum chinense",
  "fam": "Solanacées",
  "orig": "Amazonie",
  "port": "Arbuste herbacé vivace, cultivé comme annuel",
  "util": "Fruits parfumés, très peu piquants, frais ou en cuisine",
  "multi": "Semis en pépinière puis repiquage",
  "eco": {
   "ids": [
    4178
   ],
   "t": [
    20,
    26,
    15,
    32
   ],
   "p": [
    600,
    1250
   ],
   "ph": [
    6,
    6.5
   ],
   "alt": null
  }
 },
 "giraumon": {
  "sci": "Cucurbita maxima ou C. moschata",
  "fam": "Cucurbitacées",
  "orig": "Amériques",
  "port": "Liane rampante, annuelle",
  "util": "Chair du fruit cuite (soupe, gratin), graines",
  "multi": "Semis direct",
  "eco": {
   "ids": [
    819,
    820
   ],
   "t": [
    20,
    30,
    10,
    38
   ],
   "p": null,
   "ph": [
    5.5,
    7.5
   ],
   "alt": null
  }
 },
 "courgette": {
  "sci": "Cucurbita pepo",
  "fam": "Cucurbitacées",
  "orig": "Mexique et Amérique centrale",
  "port": "Herbe en touffe ou rampante, annuelle",
  "util": "Jeunes fruits, cuits",
  "multi": "Semis direct ou en godets",
  "eco": {
   "ids": [
    821
   ],
   "t": [
    17,
    30,
    6,
    40
   ],
   "p": [
    600,
    1500
   ],
   "ph": [
    5.5,
    6.8
   ],
   "alt": 1000
  }
 },
 "christophine": {
  "sci": "Sechium edule",
  "fam": "Cucurbitacées",
  "orig": "Mexique et Amérique centrale",
  "port": "Liane vivace, sur treille",
  "util": "Fruits cuits, jeunes pousses, racines",
  "multi": "Plantation du fruit entier germé",
  "eco": {
   "ids": [
    1930
   ],
   "t": [
    19,
    30,
    12,
    40
   ],
   "p": [
    800,
    2000
   ],
   "ph": [
    5.5,
    7
   ],
   "alt": 2000
  }
 },
 "pasteque": {
  "sci": "Citrullus lanatus",
  "fam": "Cucurbitacées",
  "orig": "Afrique australe",
  "port": "Herbe rampante, annuelle",
  "util": "Chair du fruit, crue ; graines",
  "multi": "Semis direct ou en godets",
  "eco": {
   "ids": [
    708
   ],
   "t": [
    20,
    35,
    15,
    40
   ],
   "p": [
    500,
    700
   ],
   "ph": [
    6,
    7
   ],
   "alt": 1000
  }
 },
 "melon": {
  "sci": "Cucumis melo",
  "fam": "Cucurbitacées",
  "orig": "Afrique tropicale et Asie du Sud",
  "port": "Herbe rampante, annuelle",
  "util": "Fruits, crus",
  "multi": "Semis direct ou en godets",
  "eco": {
   "ids": [
    815
   ],
   "t": [
    18,
    30,
    9,
    35
   ],
   "p": [
    1000,
    1300
   ],
   "ph": [
    6,
    7.5
   ],
   "alt": 1000
  }
 },
 "haricot": {
  "sci": "Vigna unguiculata subsp. sesquipedalis",
  "fam": "Fabacées",
  "orig": "Asie",
  "port": "Plante volubile, annuelle",
  "util": "Gousses très longues, cuites",
  "multi": "Semis direct, avec tuteurs",
  "eco": {
   "ids": [
    10834
   ],
   "t": [
    20,
    35,
    14,
    38
   ],
   "p": [
    1500,
    2000
   ],
   "ph": [
    5.5,
    7
   ],
   "alt": 1000
  }
 },
 "haricot_vert": {
  "sci": "Phaseolus vulgaris",
  "fam": "Fabacées",
  "orig": "Mexique et Amérique centrale",
  "port": "Plante annuelle, naine ou volubile",
  "util": "Gousses vertes, cuites",
  "multi": "Semis direct",
  "eco": {
   "ids": [
    1668
   ],
   "t": [
    16,
    25,
    7,
    32
   ],
   "p": [
    500,
    2000
   ],
   "ph": [
    5.5,
    7.5
   ],
   "alt": 3000
  }
 },
 "mais": {
  "sci": "Zea mays",
  "fam": "Poacées",
  "orig": "Mexique",
  "port": "Graminée annuelle dressée de 1,5 à 3 m",
  "util": "Épis cuits ou grillés",
  "multi": "Semis direct",
  "eco": {
   "ids": [
    2175
   ],
   "t": [
    18,
    33,
    10,
    47
   ],
   "p": [
    600,
    1200
   ],
   "ph": [
    5,
    7
   ],
   "alt": 4000
  }
 },
 "patate": {
  "sci": "Ipomoea batatas",
  "fam": "Convolvulacées",
  "orig": "Amérique centrale et du Sud",
  "port": "Liane rampante, cultivée en annuelle",
  "util": "Racines tubérisées, jeunes feuilles",
  "multi": "Boutures de bouts de lianes",
  "eco": {
   "ids": [
    1265
   ],
   "t": [
    18,
    28,
    10,
    38
   ],
   "p": [
    750,
    2000
   ],
   "ph": [
    5,
    7
   ],
   "alt": 2800
  }
 },
 "navet": {
  "sci": "Brassica rapa subsp. rapa",
  "fam": "Brassicacées",
  "orig": "Europe et Asie",
  "port": "Herbe bisannuelle cultivée comme annuelle",
  "util": "Racine renflée et feuilles",
  "multi": "Semis direct",
  "eco": {
   "ids": [
    3881
   ],
   "t": [
    10,
    17,
    7,
    30
   ],
   "p": [
    900,
    1400
   ],
   "ph": [
    6,
    6.8
   ],
   "alt": 2000
  }
 },
 "radis": {
  "sci": "Raphanus sativus",
  "fam": "Brassicacées",
  "orig": "Asie occidentale et Méditerranée (origine incertaine)",
  "port": "Herbe annuelle à racine renflée",
  "util": "Racine crue, feuilles et jeunes gousses",
  "multi": "Semis direct",
  "eco": {
   "ids": [
    1839
   ],
   "t": [
    12,
    26,
    10,
    37
   ],
   "p": [
    1000,
    1500
   ],
   "ph": [
    6,
    7
   ],
   "alt": null
  }
 },
 "dachine": {
  "sci": "Colocasia esculenta",
  "fam": "Aracées",
  "orig": "Asie du Sud-Est",
  "port": "Herbe vivace à gros tubercule",
  "util": "Tubercules et feuilles, toujours cuits",
  "multi": "Plantation de cormes ou de rejets",
  "eco": {
   "ids": [
    758
   ],
   "t": [
    21,
    28,
    10,
    35
   ],
   "p": [
    1800,
    2700
   ],
   "ph": [
    5.5,
    6.5
   ],
   "alt": 2700
  }
 },
 "tayove": {
  "sci": "Xanthosoma sagittifolium",
  "fam": "Aracées",
  "orig": "Amérique tropicale",
  "port": "Herbe vivace à gros cormes",
  "util": "Cormes et jeunes feuilles, toujours cuits",
  "multi": "Plantation de rejets ou de morceaux de cormes",
  "eco": {
   "ids": [
    2168
   ],
   "t": [
    20,
    28,
    10,
    35
   ],
   "p": [
    1000,
    2000
   ],
   "ph": [
    5.5,
    7
   ],
   "alt": 1900
  }
 },
 "igname": {
  "sci": "Dioscorea rotundata",
  "fam": "Dioscoréacées",
  "orig": "Afrique de l’Ouest",
  "port": "Liane vivace volubile, à tubercule",
  "util": "Tubercules, cuits",
  "multi": "Plantation de morceaux de tubercule ou de petits tubercules entiers",
  "eco": {
   "ids": [
    942
   ],
   "t": [
    25,
    32,
    15,
    38
   ],
   "p": [
    1000,
    1500
   ],
   "ph": [
    6.4,
    6.7
   ],
   "alt": null
  }
 },
 "igname_jaune": {
  "sci": "Dioscorea cayenensis",
  "fam": "Dioscoréacées",
  "orig": "Afrique de l’Ouest",
  "port": "Liane vivace volubile, à tubercule",
  "util": "Tubercules à chair jaune, cuits",
  "multi": "Plantation de morceaux de tubercule ou de petits tubercules entiers",
  "eco": {
   "ids": [
    5369
   ],
   "t": [
    20,
    32,
    12,
    40
   ],
   "p": [
    1200,
    1900
   ],
   "ph": [
    6,
    6.7
   ],
   "alt": null
  }
 },
 "igname_violet": {
  "sci": "Dioscorea alata",
  "fam": "Dioscoréacées",
  "orig": "Asie du Sud-Est",
  "port": "Liane vivace volubile, à tubercule",
  "util": "Tubercules à chair violette, cuits",
  "multi": "Plantation de morceaux de tubercule ou de petits tubercules entiers",
  "eco": {
   "ids": [
    936
   ],
   "t": [
    20,
    32,
    14,
    40
   ],
   "p": [
    1200,
    4000
   ],
   "ph": [
    5.5,
    6.5
   ],
   "alt": 2500
  }
 },
 "manioc": {
  "sci": "Manihot esculenta",
  "fam": "Euphorbiacées",
  "orig": "Amazonie (Brésil)",
  "port": "Arbuste vivace de 1 à 3 m",
  "util": "Racines cuites. Les variétés amères sont toxiques crues : on les râpe et on les presse (couac, cassave)",
  "multi": "Boutures de tiges",
  "eco": {
   "ids": [
    1420
   ],
   "t": [
    20,
    29,
    10,
    35
   ],
   "p": [
    1000,
    1500
   ],
   "ph": [
    5.5,
    8
   ],
   "alt": 2000
  }
 },
 "gingembre": {
  "sci": "Zingiber officinale",
  "fam": "Zingibéracées",
  "orig": "Asie du Sud-Est",
  "port": "Herbe vivace à rhizome",
  "util": "Rhizomes frais ou séchés, en épice",
  "multi": "Plantation de morceaux de rhizome portant des yeux",
  "eco": {
   "ids": [
    2177
   ],
   "t": [
    19,
    29,
    13,
    35
   ],
   "p": [
    1400,
    3000
   ],
   "ph": [
    6,
    7
   ],
   "alt": 1900
  }
 },
 "banane_cuire": {
  "sci": "Musa spp. (hybrides de Musa acuminata et de M. balbisiana)",
  "fam": "Musacées",
  "orig": "Asie du Sud-Est",
  "port": "Grande herbe vivace, faux tronc de 3 à 6 m",
  "util": "Fruits verts cuits (plantain)",
  "multi": "Rejets (« fils ») ou vitroplants",
  "eco": {
   "ids": [
    7849
   ],
   "t": [
    25,
    35,
    15,
    40
   ],
   "p": [
    1400,
    2400
   ],
   "ph": [
    5.5,
    6.5
   ],
   "alt": 2400
  },
  "agro": "Ses feuilles couvrent et protègent le sol. Gros besoin d’eau."
 },
 "bacove_beurre": {
  "sci": "Musa spp. (hybrides de Musa acuminata et de M. balbisiana)",
  "fam": "Musacées",
  "orig": "Asie du Sud-Est",
  "port": "Grande herbe vivace, faux tronc de 3 à 6 m",
  "util": "Fruits mûrs, crus",
  "multi": "Rejets (« fils ») ou vitroplants",
  "eco": {
   "ids": [
    7848
   ],
   "t": [
    23,
    33,
    12,
    42
   ],
   "p": [
    1200,
    3600
   ],
   "ph": [
    5.5,
    7.5
   ],
   "alt": 2400
  },
  "agro": "Ses feuilles couvrent et protègent le sol. Gros besoin d’eau."
 },
 "bacove_pomme": {
  "sci": "Musa spp. (hybrides de Musa acuminata et de M. balbisiana)",
  "fam": "Musacées",
  "orig": "Asie du Sud-Est",
  "port": "Grande herbe vivace, faux tronc de 3 à 6 m",
  "util": "Fruits mûrs, crus",
  "multi": "Rejets (« fils ») ou vitroplants",
  "eco": {
   "ids": [
    7848
   ],
   "t": [
    23,
    33,
    12,
    42
   ],
   "p": [
    1200,
    3600
   ],
   "ph": [
    5.5,
    7.5
   ],
   "alt": 2400
  },
  "agro": "Ses feuilles couvrent et protègent le sol. Gros besoin d’eau."
 },
 "bacove_vert": {
  "sci": "Musa spp. (hybrides de Musa acuminata et de M. balbisiana)",
  "fam": "Musacées",
  "orig": "Asie du Sud-Est",
  "port": "Grande herbe vivace, faux tronc de 3 à 6 m",
  "util": "Fruits cueillis verts, cuits",
  "multi": "Rejets (« fils ») ou vitroplants",
  "eco": {
   "ids": [
    7848
   ],
   "t": [
    23,
    33,
    12,
    42
   ],
   "p": [
    1200,
    3600
   ],
   "ph": [
    5.5,
    7.5
   ],
   "alt": 2400
  },
  "agro": "Ses feuilles couvrent et protègent le sol. Gros besoin d’eau."
 },
 "ananas": {
  "sci": "Ananas comosus",
  "fam": "Broméliacées",
  "orig": "Amérique du Sud (Brésil, Paraguay)",
  "port": "Herbe vivace en rosette de 0,6 à 1 m",
  "util": "Fruit frais, jus, conserve",
  "multi": "Rejets, bulbilles ou couronne du fruit",
  "eco": {
   "ids": [
    402
   ],
   "t": [
    21,
    30,
    10,
    36
   ],
   "p": [
    800,
    2500
   ],
   "ph": [
    4.5,
    8
   ],
   "alt": 1800
  }
 },
 "papaye": {
  "sci": "Carica papaya",
  "fam": "Caricacées",
  "orig": "Amérique centrale",
  "port": "Grande herbe en forme d’arbre, de 3 à 10 m, non ramifiée",
  "util": "Fruit mûr cru, fruit vert cuit en légume",
  "multi": "Semis de graines fraîches",
  "eco": {
   "ids": [
    630
   ],
   "t": [
    21,
    30,
    12,
    44
   ],
   "p": [
    1500,
    2500
   ],
   "ph": [
    5.5,
    7
   ],
   "alt": 2100
  }
 },
 "maracudja": {
  "sci": "Passiflora edulis",
  "fam": "Passifloracées",
  "orig": "Amérique du Sud tropicale (Brésil)",
  "port": "Liane vivace, à palisser",
  "util": "Jus et pulpe du fruit",
  "multi": "Semis, ou bouture, avec palissage sur treille",
  "eco": {
   "ids": [
    1633
   ],
   "t": [
    20,
    30,
    18,
    34
   ],
   "p": [
    900,
    2000
   ],
   "ph": [
    6,
    8
   ],
   "alt": 1300
  }
 },
 "pitaya": {
  "sci": "Hylocereus undatus",
  "fam": "Cactacées",
  "orig": "Amérique centrale",
  "port": "Cactus grimpant, vivace",
  "util": "Fruit frais",
  "multi": "Boutures de tiges, sur tuteur robuste",
  "eco": {
   "ids": [
    14639
   ],
   "t": [
    18,
    28,
    12,
    34
   ],
   "p": [
    350,
    3500
   ],
   "ph": [
    5.3,
    6.7
   ],
   "alt": null
  }
 },
 "mangue": {
  "sci": "Mangifera indica",
  "fam": "Anacardiacées",
  "orig": "Inde du Nord et Birmanie",
  "port": "Arbre toujours vert, 10 à 15 m (jusqu’à 25 m)",
  "util": "Fruit ; bois ; ombrage ; brise-vent ; feuilles et noyaux en fourrage ; miel",
  "multi": "Semis du noyau (porte-greffe) puis greffage des variétés",
  "eco": {
   "ids": [
    1416
   ],
   "t": [
    24,
    30,
    8,
    48
   ],
   "p": [
    600,
    1500
   ],
   "ph": [
    5.5,
    7.5
   ],
   "alt": 1200
  },
  "agro": "Ombre dense et forte demande en eau : peu de cultures en dessous. Les feuilles font un bon paillage. Il lui faut une saison sèche de plus de 3 mois pour bien fleurir.",
  "icraf": "Mangifera_indica_KEN"
 },
 "avocat": {
  "sci": "Persea americana",
  "fam": "Lauracées",
  "orig": "Amérique centrale",
  "port": "Arbre toujours vert dense, 10 m et plus",
  "util": "Fruit, huile, ombrage, bois",
  "multi": "Greffage des variétés. Les porte-greffes tolérants à la pourriture des racines se multiplient par voie végétative",
  "eco": {
   "ids": [
    1659
   ],
   "t": [
    14,
    40,
    10,
    45
   ],
   "p": [
    500,
    2000
   ],
   "ph": [
    5,
    5.8
   ],
   "alt": 2800
  },
  "agro": "Ombre dense et racines concurrentes : on cultive peu en dessous, sauf des haricots qui supportent l’ombre. Écorce, feuilles et noyau toxiques pour les animaux.",
  "icraf": "Persea_americana_KEN"
 },
 "orange": {
  "sci": "Citrus sinensis",
  "fam": "Rutacées",
  "orig": "Chine du Sud et Asie du Sud-Est",
  "port": "Arbre toujours vert, 5 à 10 m",
  "util": "Fruit, jus, zeste",
  "multi": "Greffage sur porte-greffe",
  "eco": {
   "ids": [
    720
   ],
   "t": [
    20,
    30,
    13,
    38
   ],
   "p": [
    1200,
    2000
   ],
   "ph": [
    5,
    6
   ],
   "alt": 2100
  }
 },
 "mandarine": {
  "sci": "Citrus reticulata",
  "fam": "Rutacées",
  "orig": "Asie du Sud-Est",
  "port": "Arbre toujours vert, 3 à 6 m",
  "util": "Fruit, jus, zeste",
  "multi": "Greffage sur porte-greffe",
  "eco": {
   "ids": [
    718
   ],
   "t": [
    23,
    34,
    12,
    38
   ],
   "p": [
    1200,
    1800
   ],
   "ph": [
    6,
    6.8
   ],
   "alt": 2300
  }
 },
 "citron": {
  "sci": "Citrus aurantiifolia",
  "fam": "Rutacées",
  "orig": "Asie du Sud-Est",
  "port": "Petit arbre épineux, 3 à 5 m",
  "util": "Jus et zeste du fruit acide",
  "multi": "Semis (les pépins sont fidèles) ou greffage",
  "eco": {
   "ids": [
    2242
   ],
   "t": [
    26,
    32,
    13,
    38
   ],
   "p": [
    2200,
    2700
   ],
   "ph": [
    6,
    6.5
   ],
   "alt": 2200
  }
 },
 "chadeque": {
  "sci": "Citrus maxima",
  "fam": "Rutacées",
  "orig": "Asie du Sud-Est",
  "port": "Arbre toujours vert, 5 à 15 m",
  "util": "Gros fruit à chair acidulée ou douce",
  "multi": "Greffage ou semis",
  "eco": {
   "ids": [
    712
   ],
   "t": [
    23,
    32,
    12,
    40
   ],
   "p": [
    1500,
    2500
   ],
   "ph": [
    5.5,
    7
   ],
   "alt": 1500
  }
 },
 "pamplemousse": {
  "sci": "Citrus × paradisi",
  "fam": "Rutacées",
  "orig": "Antilles (hybride apparu à la Barbade)",
  "port": "Arbre toujours vert, 5 à 10 m",
  "util": "Fruit frais, jus",
  "multi": "Greffage sur porte-greffe",
  "eco": {
   "ids": [
    717
   ],
   "t": [
    18,
    32,
    13,
    42
   ],
   "p": [
    1500,
    2300
   ],
   "ph": [
    6.5,
    7.3
   ],
   "alt": 800
  }
 },
 "corossol": {
  "sci": "Annona muricata",
  "fam": "Annonacées",
  "orig": "Antilles et Amérique tropicale",
  "port": "Arbre toujours vert élancé, 5 à 7 m",
  "util": "Fruit, jus, feuilles en tisane",
  "multi": "Semis (les graines se conservent longtemps) ou greffage",
  "eco": {
   "ids": [
    411
   ],
   "t": [
    20,
    30,
    13,
    36
   ],
   "p": [
    1200,
    2200
   ],
   "ph": [
    5.5,
    6.5
   ],
   "alt": 1200
  },
  "agro": "Croissance lente : du fumier au début, un paillage contre les herbes, la couronne conduite au-dessus de 1 m pour bien ramifier. Protéger les fruits des oiseaux.",
  "icraf": "Annona_muricata_KEN"
 },
 "goyave": {
  "sci": "Psidium guajava",
  "fam": "Myrtacées",
  "orig": "Amérique centrale et du Sud",
  "port": "Petit arbre, 3 à 8 m",
  "util": "Fruit frais, jus, confiture, feuilles en tisane, bois",
  "multi": "Semis, drageons, marcottes ou greffage (greffe conseillée pour le fruit frais)",
  "eco": {
   "ids": [
    1804
   ],
   "t": [
    20,
    33,
    10,
    45
   ],
   "p": [
    1000,
    3000
   ],
   "ph": [
    5.5,
    7.5
   ],
   "alt": 2000
  },
  "agro": "Pousse vite, supporte la taille. Elle drageonne et peut devenir envahissante : surveillez-la. Taillez branches et racines si elle concurrence les cultures voisines.",
  "icraf": "Psidium_guajava_KEN"
 },
 "prune_cythere": {
  "sci": "Spondias dulcis (Spondias cytherea)",
  "fam": "Anacardiacées",
  "orig": "Mélanésie et Polynésie",
  "port": "Arbre de 10 à 25 m",
  "util": "Fruit frais, jus, jeunes feuilles",
  "multi": "Boutures de branches, ou semis",
  "eco": {
   "ids": [
    2000
   ],
   "t": [
    22,
    27,
    12,
    35
   ],
   "p": [
    900,
    1800
   ],
   "ph": [
    5.5,
    6.5
   ],
   "alt": 1000
  }
 },
 "ramboutan": {
  "sci": "Nephelium lappaceum",
  "fam": "Sapindacées",
  "orig": "Malaisie et Indonésie",
  "port": "Arbre toujours vert, 10 à 20 m",
  "util": "Fruit frais, en conserve",
  "multi": "Greffage ou marcottage (les semis donnent souvent des pieds mâles)",
  "eco": {
   "ids": [
    1528
   ],
   "t": [
    21,
    35,
    10,
    42
   ],
   "p": [
    2000,
    3000
   ],
   "ph": [
    5,
    6.5
   ],
   "alt": 1950
  }
 },
 "parepou": {
  "sci": "Bactris gasipaes",
  "fam": "Arécacées",
  "orig": "Amazonie",
  "port": "Palmier à plusieurs troncs épineux, 10 à 20 m",
  "util": "Fruits cuits, riches en amidon ; cœur de palmier",
  "multi": "Semis de graines fraîches, ou rejets",
  "eco": {
   "ids": [
    2307
   ],
   "t": [
    18,
    28,
    12,
    35
   ],
   "p": [
    2000,
    4000
   ],
   "ph": [
    5,
    6.5
   ],
   "alt": 2000
  }
 },
 "comou": {
  "sci": "Oenocarpus bataua",
  "fam": "Arécacées",
  "orig": "Amazonie et Guyanes",
  "port": "Palmier à tronc unique, 10 à 25 m",
  "util": "Pulpe des fruits pour la boisson épaisse et l’huile",
  "multi": "Semis de graines fraîches"
 },
 "coco": {
  "sci": "Cocos nucifera",
  "fam": "Arécacées",
  "orig": "Pacifique (origine discutée)",
  "port": "Palmier à tronc élancé, souvent courbé, jusqu’à 20 m",
  "util": "Noix, eau, lait, huile (coprah), fibre, bois, palmes",
  "multi": "Semis de noix mûres, en pépinière pendant 4 mois",
  "eco": {
   "ids": [
    744
   ],
   "t": [
    22,
    34,
    14,
    38
   ],
   "p": [
    1200,
    2400
   ],
   "ph": [
    5,
    8
   ],
   "alt": 1500
  },
  "agro": "Climat chaud et humide du littoral, sols sableux légers.",
  "icraf": "Cocos_nucifera_KEN"
 }
};
