# Tests de SmartGarden

Ces tests vérifient l'appli **toute seule**, comme le ferait quelqu'un qui l'ouvre sur son téléphone et clique partout.
Ils se lancent **automatiquement à chaque envoi sur GitHub** (voir plus bas), et vous pouvez aussi les lancer chez vous.

## Ce qui est vérifié

| Suite | Ce qu'elle contrôle |
|---|---|
| `statique` | Le code se lit sans erreur, aucun identifiant en double dans les pages, les fichiers de données (`data/`) sont du JSON valide, tout ce que charge `index.html` est dans le mode hors connexion (`sw.js`), les liens et images existent. 1 seconde. |
| `modele` | Les **chiffres du calcul** (gain par mois, rentabilité, plan de l'année) pour les 4 territoires × 3 années (faible, moyenne, forte pression) × 3 façons de cultiver, comparés aux chiffres enregistrés dans `tests/reference/modele/`. Si un chiffre bouge sans que vous l'ayez voulu, c'est signalé. |
| `calendrier` | L'ordre des sections (Quoi planter, Fiche d’un fruit ou d’un légume, Où vendre, En savoir plus, qui contient Mon plan de l'année), le calendrier de plantation d'un légume **sur téléphone** (la zone verte de récolte reste visible pour les 59 cultures, à 390, 360 et 320 px), le toucher et le glissement du doigt, le calendrier annuel (cadre jaune des semaines idéales), clair et sombre, les 4 territoires. |
| `fiches` | « Fiche d’un fruit ou d’un légume » : le menu déroulant « Légume ou fruit » (5 groupes, 59 cultures, ordre alphabétique) ; la fiche d'identité de chaque culture (première ligne toujours visible : nom botanique, famille, origine ; le reste se déplie : usages, multiplication, conditions idéales FAO, nuisibles, liens vers les sources) ; `js/reference.js` ; « Voisins et rotation » et « Tous les chiffres » qui se déplient, les chiffres de référence rangés dans « Tous les chiffres » ; « Où vendre » absent de la fiche, dont le menu suit le choix dans les deux sens (menu, calendrier annuel, cartes) ; les chiffres du modèle, « vos valeurs », l'accès depuis le calendrier annuel et « Quoi planter ». Écart d’agroforesterie dans la fiche des arbres qui ont une source. |
| `etapes` | La frise des prochaines étapes (une semaine à la fois, ruban des 52 semaines, Précédent, Suivant, Pause, défilement automatique, animations réduites), « Démarrer ce plan », la cloche (pastille, « Fait », rattrapage, semaine prochaine, notifications) calculée sur la vraie semaine, et les textes courts en badges (À éviter, plan de la fiche, visite guidée, introduction) dans les 4 territoires, puis : voisins et rotation sans phrase répétée, façons de cultiver en barres, « Où vendre » et chiffres de la fiche en pastilles, plan de l'année expliqué en pastilles, rond jaune plein pour la meilleure semaine. Légendes placées avant le graphique de pluie et avant la liste des marchés ; « Où vendre » en lignes titrées. |
| `pied` | Le pied de page : le lien « À propos » (avant Confidentialité et Supprimer mon compte) ouvre une fenêtre avec trois raccourcis, Méthode, Sources, Mise à jour ; Échap, Fermer, retour du focus, contenu rempli, 4 territoires, téléphone et ordinateur, clair et sombre. Aussi : « Mon plan de l'année » premier volet de « En savoir plus », et les cartes de la fiche d'identité qui se suivent sur une ligne. |
| `parcelle` | Le relevé des coins d'une parcelle : le cas d'une surface absurde (1 m² au lieu de 250 m², alerte et pas de bouton « Prendre »), un bon relevé de 250 m², le GPS trop imprécis ou qui n'a pas bougé. Les coins sont numérotés dans l’ordre d’ajout, dans la liste et sur le plan. |
| `ferme` | Ma ferme : parcelles, cultures associées, ventes avec comparaison de prix, récolte, 15 arbres en grille, plan, bilan, type de parcelle (légumes, arbres fruitiers ou les deux), synchronisation, territoires qui ne se mélangent pas, anciennes données, effacement, verrou Pro. « Autre emplacement » à la plantation ; repère d’écartement des arbres (verger et agroforesterie, avec la source). |
| `comptes` | Connexion Google, Apple, lien par e-mail, mot de passe, suppression du compte, liens du pied de page. Supabase est simulé : aucun vrai compte n'est touché. |
| `visite_pro` | La visite guidée (4 étapes, tient dans l'écran, se rappelle qu'elle est vue, arrive dans la bonne rubrique) et les verrous des deux formules payantes (« Je vends » et Pro) dans une quinzaine de situations (déconnecté, gratuit, abonné Je vends ou Pro, premier mois offert, mois terminé, échu, hors ligne, horloge reculée, réglage d’origine…), le choix de formule et de durée, les moyens de paiement affichés, et la suppression d’un compte avec abonnement. |
| `parcours` | Les deux écrans de départ avec « Passer » (ce qui m’intéresse, avec le même choix que dans les réglages ; puis l’emplacement, avec « Me localiser » et les coordonnées GPS), les trois niveaux (Je démarre, Je vends, Ma ferme ; l’ancien « Mes arbres » est repris comme « Ma ferme » : chacun n’affiche que ses rubriques et on peut en changer), l’aperçu Pro, mode de travail (à la main, motoculteur, tracteur), réglages rangés en groupes repliés, un seul ouvert à la fois, avec la valeur de chacun sur sa ligne, tutoriels de rubrique en fenêtre dont celui de « Mes réglages » (une étape par ligne), pied des réglages en trois lignes entières, premiers pas du profil choisi (adaptés à ce que porte la parcelle), touchables sur toute la ligne et cochés tout seuls, invitation à enregistrer son profil, titres dépliables neutres. |
| `territoires` | Guyane, Guadeloupe, Martinique et Réunion : démarrage, visite guidée, pied de page, calendrier annuel, les 3 façons de cultiver. |

L'horloge de la page est **figée au 1er décembre 2026** : les résultats ne dépendent donc pas du jour où vous lancez les tests.
Les tests n'utilisent **jamais votre vrai `js/config.js`** (ils injectent leur propre configuration) : mettre vos vraies clés Supabase ne les change pas.

## Automatique : GitHub Actions

Rien à faire. Les fichiers `.github/workflows/tests.yml` et `donnees.yml` sont lus par GitHub.

- À chaque `git push` sur `main` (et à chaque demande de fusion), tout est lancé (environ 8 minutes).
- Les envois qui ne touchent que `data/` (la mise à jour hebdomadaire des prix) ne lancent que le contrôle rapide des données (quelques secondes).
- Dans le dépôt GitHub, onglet **Actions** : coche verte = tout va bien, croix rouge = cliquez dessus, puis sur « Lancer tous les tests » : les lignes `ÉCHEC` disent ce qui ne va pas. GitHub vous envoie aussi un e-mail en cas d'échec.
- Bouton **Run workflow** (onglet Actions, « Tests ») pour relancer à la main.

Pour empêcher de mettre en ligne quelque chose de cassé : GitHub, *Settings > Branches > Add rule* sur `main`, cochez *Require status checks to pass* et choisissez « tests ».

## Les lancer chez vous

Une seule fois :

```
pip install -r tests/requirements.txt
python -m playwright install chromium
```

(Node 18 ou plus doit être installé, pour le modèle de calcul.) Puis, depuis le dossier du projet :

```
python tests/run.py                  tout
python tests/run.py calendrier       une suite seulement (statique, modele, calendrier, fiches, etapes, ferme, comptes, visite_pro, parcours, territoires)
python tests/run.py --rapide         tout sauf le modèle de calcul (le plus long)
python tests/run.py --detail         affiche des détails en plus, utile pour comprendre un échec
node tests/statique.js               le contrôle rapide du code et des données, sans Python
node tests/modele.js verifier        le modèle seul, sans Python
```

Si vous avez déjà Chrome et ne voulez pas télécharger Chromium : `CHROME_PATH="/chemin/vers/chrome" python tests/run.py`.
Le résultat finit par `TOUT PASSE` (code de sortie 0) ou `ÉCHEC dans : …` (code 1).

## Quand un test échoue

1. Lisez la ligne `ÉCHEC` : elle décrit en français ce qui ne va pas.
2. Si vous venez de changer quelque chose, c'est probablement votre changement qui a un effet de bord : corrigez-le.
3. Si le changement est **voulu**, mettez le test à jour (voir ci-dessous).

**Vous avez volontairement changé le modèle de calcul** (un rendement, un prix, une pression) : les chiffres de référence doivent suivre.
Lancez `python tests/run.py --maj-modele`, regardez avec `git diff tests/reference` que seuls les chiffres voulus ont changé, puis envoyez le tout.

**Vous avez volontairement changé un texte ou un titre** (par exemple le nom d'une section) : cherchez ce texte dans `tests/test_*.py` et mettez-le à jour.

## Ajouter un test

Dans le fichier de la suite concernée (`tests/test_ferme.py`, etc.), une vérification s'écrit :

```python
ctx, pg, errs = t.nouveau(cloud=False)            # ouvre l'appli sur un téléphone, sans compte
pg.locator('#compteBtn').click()                  # un clic
t.ok(pg.locator('#compte').is_visible(), 'le panneau du compte s’ouvre')   # la vérification, avec sa phrase
ctx.close()
```

`t.nouveau(...)` accepte `cloud=True` (faux Supabase pour les comptes), `scheme='dark'`, `w=` et `h=` (taille d'écran), `touch=True`,
`q='?t=martinique&test=1'` (territoire), `etat={…}` (profil de départ) ou `etat=False` (première visite).
Pour une nouvelle suite : créez `tests/test_<nom>.py` avec une fonction `tester(t)` et ajoutez `<nom>` à `SUITES_CHROME` dans `tests/run.py`.

## Les fichiers

```
tests/run.py              lance tout
tests/commun.py           serveur local, navigateur, horloge figée, outils communs
tests/mock_supabase.js    faux Supabase pour les tests de comptes et de synchronisation
tests/statique.js         contrôle du code et des données
tests/modele.js           test du modèle de calcul (et mise à jour des références)
tests/reference/modele/   chiffres de référence du modèle (un fichier par cas)
tests/test_*.py           les suites de navigateur
.github/workflows/        lancement automatique par GitHub
```
