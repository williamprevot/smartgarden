# Ajouter un territoire à SmartGarden

Tout ce qui est propre à un territoire vit dans un seul fichier, `js/territoires/<nom>.js`, et dans un dossier de données.
Le code de calcul (`js/app.js`) est le même partout. La Guyane est le modèle : `js/territoires/guyane.js` et `data/`.

## Comment ça s'ouvre

| Adresse | Résultat |
|---|---|
| `https://…/` | Guyane (comportement actuel, rien ne change) |
| `https://…/?t=guadeloupe` | Guyane aussi, tant que le fichier dit `pret:false` |
| `https://…/?t=guadeloupe&test=1` | Guadeloupe en essai (pour vérifier, pas pour les agriculteurs) |
| `https://…/?t=martinique&test=1` | Martinique en essai |
| `https://…/?t=reunion&test=1` | La Réunion en essai |

Quand un territoire est vraiment prêt, on passe `pret:true` dans son fichier. Il faudra alors ajouter un choix de territoire dans l'appli
(il n'existe pas encore : aujourd'hui l'appli s'ouvre sur la Guyane).

## Les étapes pour un nouveau territoire

1. Copier `js/territoires/guyane.js` vers `js/territoires/<nom>.js` et changer `id`, `nom`, `en`, `de`, `cle` (clé de sauvegarde, différente de celle de la Guyane).
2. Créer `data/<nom>/` avec `climat.json`, `mercuriales.json`, `carburant.json`, `enso.json` (même forme que ceux de `data/`).
3. Remplir dans le fichier territoire : stations météo (`stations`, `norm`), communes (`noeuds`, `routes`), zones (`zones`), marchés (`marches`, `noeudMarche`), sols (`sols`, `solsParNoeud`).
4. Écrire `sources` (la phrase d'accueil qui dit d'où viennent les prix, la météo et le carburant) et régler `prixGros` : 0,77 si les prix suivis sont des prix de détail (Guyane), 1 si ce sont déjà des prix producteurs (Guadeloupe, La Réunion). Renseigner aussi `coeurPluie` (les deux mois les plus arrosés, pour la carte « climat récent »).
5. Ajouter `<script src="js/territoires/<nom>.js" defer></script>` dans `index.html` et le fichier dans `COQUILLE` de `sw.js`.
6. Tester : `?t=<nom>&test=1`, puis comparer avec la Guyane pour vérifier qu'elle n'a pas bougé.

## Guyane : calage des légumes-fruits sur le référentiel (1er décembre 2026)

Source : référentiel technico-économique de la chambre d'agriculture de Guyane et du CT Guyane, version du 19 novembre 2018 (fiches pages 11 à 39).
Le référentiel donne un rendement vendu par are et par cycle, un prix gros et détail de 2019, des charges et un temps de travail. Sa « marge brute » est
rendement × prix − charges, sans le travail du producteur.

| Légume (plein champ) | Rendement référentiel | Rendement de l'appli, meilleure semaine, pression moyenne | Travail référentiel | Revenu horaire d'après le référentiel (prix gros) |
|---|---|---|---|---|
| Aubergine | 4,7 kg/m² (20 semaines) | 2,7 kg/m² (avant : 1,9) | 42 h pour 100 m² | 17 €/h |
| Tomate | 2,15 kg/m² (15 semaines) | 1,9 kg/m² | 35 h pour 100 m² | 15 €/h |
| Piment | 2,25 kg/m² (30 semaines) | 0,65 kg/m² | 47 h pour 100 m² | 15 €/h |
| Concombre | 1,65 kg/m² (11 semaines) | 2,1 kg/m² | 22 h pour 100 m² | 7 €/h |

Ce qui a été changé en v19 : la serre réduit les pertes dues aux animaux (référentiel : 20 % au lieu de 30 % pour la tomate, 10 % au lieu de 17 % pour le piment, soit un facteur 0,65 dans `ABRI_ANIM`),
et le rendement de base de l'aubergine passe de 4,0 à 5,6 kg/m² (l'appli donnait la moitié du référentiel).

Ce qui n'a pas été changé, et pourquoi :
- Piment fort : l'appli utilise un prix de 10 €/kg (mercuriales DAAF) contre 3,75 à 5,45 dans le référentiel, qui mélange piments forts et végétariens. Garder un rendement plus bas évite de compter deux fois la différence.
- Tomate sous serre : le référentiel compte 25 semaines de culture contre 15 en plein champ, pour 1,47 fois plus de récolte. L'appli garde le même cycle dans les deux modes et un facteur de rendement de 1,3 (`ABRI_RDT`). Elle ne peut pas distinguer les deux durées. À recaler avec des récoltes réelles sous serre.
- Le référentiel ne donne aucune fiche sous serre pour l'aubergine, le concombre ou le poivron : leurs chiffres sous abri sont une extrapolation de la tomate.
- Temps de travail payé au SMIC : c'est ce qui rend ocre la tomate, le concombre et le piment en plein champ. Le référentiel ne compte pas ce travail.

## Guadeloupe : où on en est (1er décembre 2026)

### Réel et contrôlé

| Donnée | Fichier | Source |
|---|---|---|
| Climat mensuel 2015 à octobre 2026 : pluie, température moyenne et maximale, ensoleillement | `data/guadeloupe/climat.json` | Station Météo-France du Raizet (78897), lue sur Infoclimat. Les totaux annuels de pluie et de soleil ont été recoupés pour 11 années complètes. |
| Normales 1991 à 2020 (pluie, température, soleil) | `js/territoires/guadeloupe.js` | Infoclimat, même station. Recoupées avec les écarts affichés sur les pages annuelles. |
| Prix producteurs mensuels de 22 produits, de septembre 2025 à septembre 2026 | `data/guadeloupe/mercuriales.json` | DAAF Guadeloupe, marché de Gourdeliane, tableau du 16 septembre 2026 (relu via Karibinfo). Ce sont des prix de gros payés aux producteurs, pas des prix de détail. |
| Carburant de décembre 2026 : gazole 2,07 €, sans plomb 1,80 € | `data/guadeloupe/carburant.json` | Arrêté préfectoral, relayé par RCI Guadeloupe (30/11/2026) et France-Antilles. Un seul mois : il manque l'historique. |
| El Niño / La Niña | `data/guadeloupe/enso.json` | NOAA, identique à la Guyane. |

### Provisoire (à remplacer)

- **Distances par la route** : calculées à vol d'oiseau multipliées par 1,35. À remplacer par les vraies distances entre communes et marché.
- **Sols** : un seul sol aux valeurs neutres. Il faut les sols de Grande-Terre (argileux, calcaires) et de Basse-Terre (volcaniques) avec la chambre d'agriculture.
- **Prix des cultures sans relevé** (brèdes, radis, pak-choï, etc.) : le prix de départ de l'appli (calé sur la Guyane) est multiplié par `coefPrix` = 0,53. Ce 0,53 vient de l'écart médian entre Gourdeliane et la Guyane sur les 16 cultures communes. C'est une estimation, pas un relevé.
- **Une seule zone climatique** : le Raizet représente le centre et la Grande-Terre.

### Absent

- **Basse-Terre** : bien plus arrosée que le Raizet. Il faut une station Météo-France côté Basse-Terre (Capesterre, Sainte-Rose ou Saint-Claude) avant d'ouvrir cette zone.
- **Autres marchés** que Gourdeliane (Pointe-à-Pitre, Basse-Terre, Le Moule) et leurs prix.
- **Calibrage agronomique** : rendements, durées de cycle, coûts et ravageurs sont ceux de la Guyane. Source à demander : Référentiel technico-économique maraîchage de la chambre d'agriculture de Guadeloupe (2012 à 2016).
- **Ravageurs locaux** : le gibier et les mouches des fruits de la Guyane ne s'appliquent pas tels quels. Il faut les ennemis des cultures guadeloupéens.
- **Cyclones** : risque et période (juin à novembre) non pris en compte.
- **Textes de l'appli** : plusieurs aides et explications citent encore la Guyane (référentiel 2019, DAAF Guyane).
- **Choix du territoire** dans l'appli, et sauvegarde en ligne par territoire (aujourd'hui limitée à la Guyane).

### Mettre à jour les données de Guadeloupe

- **Prix** : chaque mois, le tableau DAAF « Prix producteurs moyens mensuels, marché de Gourdeliane » est republié (les PDF sont relayés par Karibinfo). Ajouter une ligne par produit dans `releves` (date au 15 du mois, `prix` en €/kg). Les correspondances produit DAAF vers cultures de l'appli sont dans `correspondance`.
- **Climat** : une fois par mois, ajouter le mois écoulé pour la station du Raizet depuis la page annuelle d'Infoclimat (`https://www.infoclimat.fr/climatologie/annee/<année>/le-raizet-guadeloupe/valeurs/78897.html`). Ne pas ajouter un mois en cours : un mois incomplet fausse les moyennes.
- **Carburant** : chaque 1er du mois, ajouter `"AAAA-MM": {"essence": …, "gazole": …}` dans `carburant.json`.


## Martinique : où on en est (1er décembre 2026)

### Réel et contrôlé

| Donnée | Fichier | Source |
|---|---|---|
| Climat mensuel de 2016 à novembre 2026 : pluie, température moyenne et maximale, ensoleillement | `data/martinique/climat.json` | Station Météo-France du Lamentin (78925), lue sur Infoclimat. Les totaux annuels de pluie et de soleil ont été recoupés pour 10 années complètes. |
| Normales 1991 à 2020 | `js/territoires/martinique.js` | Infoclimat, même station. Les totaux annuels (2 056,6 mm, 2 489 h) concordent. |
| Carburant de janvier à décembre 2026 (sans août) : décembre à 1,79 € le sans-plomb et 2,07 € le gazole | `data/martinique/carburant.json` | Arrêtés préfectoraux, relayés par leprixducarburant.com, Martinique La 1ère, Zayactu. |
| El Niño / La Niña | `data/martinique/enso.json` | NOAA, identique à la Guadeloupe (même bassin). |

### Provisoire (à remplacer)

- **Tous les prix** : aucun relevé DAAF n'est encore saisi (`mercuriales.json` est vide). Les prix de départ sont ceux de la Guyane multipliés par `coefPrix` = 0,53, le coefficient de la Guadeloupe. Les PDF de la DAAF Martinique (marché du Parc Floral et marché de gros de Dillon, une mercuriale par mois) ne s'ouvrent pas avec les outils actuels : il faut les saisir à la main ou en trouver un relais lisible. Le Parc Floral relève des prix de détail : si l'on s'en sert, mettre `prixGros` à 0,77.
- **Distances par la route**, **sols** (un seul sol aux valeurs neutres) : comme pour la Guadeloupe.
- **Une seule station** : Le Lamentin représente le centre et la côte Atlantique, alors que le nord Caraïbe et le nord Atlantique reçoivent bien plus de pluie, le sud bien moins.
- **Ensoleillement de novembre 2026 : 316 h** au Lamentin, très au-dessus de la normale (183 h). Valeur de la source, à surveiller au prochain mois.

### Absent

- Les autres stations (nord, sud), les prix, le calibrage des rendements et des ravageurs (référentiel de la chambre d'agriculture de Martinique à demander), les cyclones (juin à novembre), la saison des pluies des textes de l'appli.

### Mettre à jour les données de Martinique

- **Climat** : chaque mois, ajouter le mois écoulé depuis `https://www.infoclimat.fr/climatologie/annee/<année>/le-lamentin/valeurs/78925.html`.
- **Carburant** : chaque 1er du mois, ajouter `"AAAA-MM": {"essence": …, "gazole": …}` (publié par la préfecture la veille).
- **Prix** : saisir les mercuriales DAAF Martinique dans `releves` dès qu'elles sont lisibles, puis remplir `correspondance`.

## La Réunion : où on en est (1er décembre 2026)

### Réel et contrôlé

| Donnée | Fichier | Source |
|---|---|---|
| Climat mensuel de 2016 à novembre 2026 | `data/reunion/climat.json` | Station Météo-France de Saint-Denis Gillot (61980), lue sur Infoclimat. Totaux annuels recoupés pour 10 années complètes. |
| Normales 1991 à 2020 | `js/territoires/reunion.js` | Infoclimat, même station (1 530 mm, 2 567 h). |
| Carburant de janvier à décembre 2026 : décembre à 1,82 € le sans-plomb et 1,62 € le gazole | `data/reunion/carburant.json` | Arrêtés préfectoraux, relayés par leprixducarburant.com et la presse locale. |
| Niveau des prix producteurs (marché de gros) | `data/reunion/mercuriales.json` | DAAF Réunion, relevé du 29 novembre 2026, lu via mflreunion.re (données ouvertes). 15 cultures communes avec l'appli. |

### Provisoire (à remplacer)

- **Un seul relevé de prix par produit** (29/11/2026). Il sert à fixer `coefPrix` = 0,56 (écart médian avec la Guyane), pas à dessiner une saison des prix. L'écart varie beaucoup d'une culture à l'autre : la tomate de plein champ est à 1,65 €/kg à La Réunion contre environ 3,8 € dans l'appli. Il faut l'historique mensuel de chaque produit (mflreunion.re le garde depuis janvier 2024) pour que les prix suivent la réalité.
- **Une seule zone, le littoral nord** : Gillot ne représente ni l'ouest (plus sec), ni le sud, ni l'est (très arrosé), ni les Hauts. Ajouter une station par région avant d'ouvrir l'île entière (Pierrefonds pour le sud, une station de l'est, une des Hauts).
- **Pas d'El Niño** : `enso.json` n'a pas de prévision, l'appli ne pondère pas les saisons.
- **Distances par la route**, **sols** : comme ailleurs. Le marché de gros n'a pas de lieu précis dans la mercuriale : Saint-Denis est un choix par défaut.

### Absent

- **Cyclones** (janvier à mars) : risque non pris en compte, alors que janvier 2018 a donné 720 mm en un mois à Gillot.
- **Cultures locales** (letchi, vanille, géranium, canne, chouchou des Hauts), calibrage des rendements et des ravageurs (référentiel de la chambre d'agriculture de La Réunion à demander).
- Textes de l'appli qui parlent encore des saisons de la Guyane.

### Mettre à jour les données de La Réunion

- **Prix** : une fois par semaine, relever la mercuriale « marché de gros » sur mflreunion.re (source DAAF Réunion) et ajouter une ligne par produit au kilo dans `releves`.
- **Climat** : chaque mois, ajouter le mois écoulé depuis `https://www.infoclimat.fr/climatologie/annee/<année>/sainte-marie-aeroport-de-saint-denis-gillot/valeurs/61980.html`.
- **Carburant** : chaque 1er du mois, ajouter la ligne du mois.
