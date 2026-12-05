# SmartGarden

Web app d'aide à la décision pour les maraîchers et producteurs de fruits de Guyane (le niveau « Je démarre » est gratuit) :
quoi planter, quand, avec quoi l'associer, et où vendre chaque légume ou fruit. Elle tient compte
du climat réel des onze dernières saisons, de la saison El Niño / La Niña annoncée, du sol, de la
rotation et des ennemis communs aux cultures, du travail, du prix du carburant fixé par la préfecture,
des distances routières jusqu'aux marchés et des prix DAAF. L'appli compte 37 légumes et 22 fruits ;
des mercuriales DAAF, seuls les œufs, le couac, le radis et les petits avocats n'ont pas de prix suivi.

Elle s'installe sur le téléphone comme une application et fonctionne hors connexion au champ.
Un compte gratuit sauvegarde les réglages et la ferme (parcelles, cultures, arbres) de chaque agriculteur.

## Publier sur le Play Store

L'appli s'installe déjà depuis le navigateur (bouton « Installer l'appli »). Pour la proposer aussi sur le
Google Play Store, suivez `stores/GUIDE-PLAY-STORE.md` : les textes de la fiche, la bannière et les captures
d'écran sont prêts dans `stores/` et `img/captures/`.

## Choix techniques

| Besoin | Choix | Pourquoi |
|---|---|---|
| Site | HTML, CSS et JavaScript sans compilation | Même façon de travailler que vos projets précédents : on ouvre les fichiers dans VS Code, on modifie, on pousse. |
| Hébergement | **Cloudflare Pages** (gratuit) | Bande passante illimitée, HTTPS automatique, mise en ligne à chaque `git push`, usage commercial autorisé. |
| Comptes et base de données | **Supabase** (gratuit, serveurs en Europe) | Connexion, base de données et règles de sécurité prêtes à l'emploi, sans serveur à écrire. |
| Hors connexion | Service worker + manifeste | L'appli s'ouvre sans réseau et s'installe sur l'écran d'accueil. |

Sans Supabase configuré, l'appli marche quand même : les données restent sur l'appareil.

## Structure du projet

```
index.html               — la page (structure uniquement)
css/styles.css           — tous les styles
js/app.js                — calculs et affichage (modèle climat, marchés, fruits, rotation, Ma ferme…)
                           généré depuis la page maître de l'artifact ; css/styles.css et index.html aussi
js/territoires/*.js      — tout ce qui est propre à un territoire (Guyane prête, Guadeloupe, Martinique et La Réunion en brouillon) : voir TERRITOIRES.md
js/cloud.js              — comptes et sauvegarde en ligne (Supabase)
js/pro.js                — niveaux gratuit, « Je vends » et Pro (droits, verrous, fenêtre des formules)
js/config.js             — les 2 clés Supabase à renseigner
data/*.json              — archives de départ : climat, carburant, El Niño, mercuriales
data/guadeloupe/*.json    — mêmes archives pour la Guadeloupe (brouillon, non visible dans l'appli)
data/martinique/*.json    — idem pour la Martinique (brouillon, prix à saisir)
data/reunion/*.json       — idem pour La Réunion (brouillon, un seul relevé de prix)
outils/importer_mercuriales.py — ajoute les PDF de mercuriales DAAF à data/mercuriales.json
outils/minifier.py — construit dist/ : le même site avec JS et CSS minifiés (environ 20 % d'octets en moins). Les sources restent lisibles ; mettre en ligne dist/ si vous voulez la version allégée
sw.js                    — fonctionnement hors connexion
_headers                 — en-têtes de sécurité envoyés par l'hébergeur (voir SECURITY.md)
LICENSE, SECURITY.md, MONETISATION.md — licence, politique de sécurité, guide pour commencer à encaisser
manifest.webmanifest     — installation sur téléphone
js/installer.js          — bouton « Installer l'appli »
js/tour.js               — visite guidée de la première connexion (s’adapte au niveau choisi, rejouable depuis les réglages)
js/parcours.js           — parcours de découverte : premiers pas selon le profil choisi (toute la ligne se touche), tutoriel en fenêtre la première fois qu’on s’arrête dans une rubrique (réglages compris), invitation à enregistrer son profil. Mémoire : clé `cmg-parcours-v2`
img/                     — icônes et captures d'écran
stores/                  — fiche, bannière et guide pour le Play Store
confidentialite.html     — politique de confidentialité (à compléter : contact)
supabase/schema.sql      — tables et règles de sécurité
supabase/pro.sql         — abonnements (« Je vends » et Pro), premier mois offert, sauvegarde réservée aux formules payantes
supabase/ferme.sql       — arbres de « Ma ferme » et résultats anonymes regroupés (3 agriculteurs minimum, refus respecté)
supabase/AUTH.md         — connexion Google, Apple et lien par e-mail, pas à pas
supabase/functions/      — paiement Stripe (create-checkout, stripe-webhook, billing-portal) et suppression de compte (delete-account)
supabase/PRO.md          — guide pas à pas pour ouvrir les abonnements (trois niveaux, prix, moyens de paiement)
supabase/COMPTES.md      — créer, aider et supprimer des comptes (e-mails en français, SQL utiles)
cgv.html, mentions-legales.html — modèles à compléter avant d'encaisser
supabase/archives_initiales.sql — chargement des archives dans la base
```

## Mise en ligne (environ 20 minutes)

### 1. Tester sur votre ordinateur

1. Ouvrez le dossier dans VS Code.
2. Installez l'extension **Live Server**, puis clic droit sur `index.html` → *Open with Live Server*.
3. L'appli s'ouvre dans le navigateur, en mode local (sans comptes).

### 2. Créer la base Supabase

1. Créez un compte sur [supabase.com](https://supabase.com) (gratuit, sans carte bancaire).
2. *New project* : donnez un nom, un mot de passe de base (gardez-le), région **Europe West (Paris)**.
3. Menu *SQL Editor* → *New query* : collez le contenu de `supabase/schema.sql` → *Run*.
4. Nouvelle requête : collez `supabase/archives_initiales.sql` → *Run*.
5. *Authentication* → *Sign In / Providers* → **Email** activé.
   - Pour vos premiers tests, vous pouvez désactiver *Confirm email*.
   - Avant d'ouvrir l'appli au public, réactivez-le et configurez un envoi d'e-mails (étape 5).
6. *Project Settings* → *API* : copiez **Project URL** et la clé **anon public**, et collez-les dans `js/config.js`.
   Ne copiez jamais la clé *service_role* dans le projet.

### 3. Mettre le code sur GitHub

Dans VS Code : onglet *Source Control* → *Publish to GitHub* (dépôt public ou privé).
Ou en ligne de commande :

```
git init
git add .
git commit -m "Première version"
git branch -M main
git remote add origin https://github.com/VOTRE_COMPTE/smartgarden.git
git push -u origin main
```

### 4. Héberger sur Cloudflare Pages

1. Créez un compte sur [dash.cloudflare.com](https://dash.cloudflare.com) (gratuit).
2. *Workers & Pages* → *Create* → onglet *Pages* → *Connect to Git* → choisissez le dépôt.
3. Réglages de build :
   - *Framework preset* : **None**
   - *Build command* : **laisser vide**
   - *Build output directory* : **/**
4. *Save and Deploy*. L'appli est en ligne sur `https://<nom-du-projet>.pages.dev` (par exemple `https://smartgarden.pages.dev` si ce nom est libre).
5. Retour dans Supabase : *Authentication* → *URL Configuration* → mettez cette adresse dans
   *Site URL* et ajoutez-la dans *Redirect URLs* (liens d'activation et de mot de passe oublié).

Ensuite, chaque `git push` met l'appli à jour automatiquement.
Pensez à changer `VERSION` dans `sw.js` à chaque mise en ligne pour que les téléphones la récupèrent.

Alternative sans Cloudflare : GitHub → *Settings* → *Pages* → *Deploy from a branch* → `main` / `root`.

### 5. Avant d'ouvrir au public

- **E-mails** : l'envoi intégré de Supabase est limité à quelques e-mails par heure. Créez un compte
  gratuit sur [resend.com](https://resend.com) (3 000 e-mails par mois), puis dans Supabase :
  *Authentication* → *Emails* → *SMTP Settings* avec les identifiants Resend. Réactivez *Confirm email*.
- **Confidentialité** : remplacez `CONTACT_A_COMPLETER` dans `confidentialite.html`.
- **Nom de domaine** (facultatif) : Cloudflare Pages → *Custom domains*.

## Mise à jour des données

Le climat, le prix du carburant, la prévision El Niño et les mercuriales sont mis à jour chaque
mercredi et samedi par une tâche planifiée Claude. L'appli lit d'abord `data/*.json`, puis la table
`archives` de Supabase si elle est plus récente. Pour que la tâche écrive directement dans Supabase,
connectez le connecteur Supabase dans Claude.

Mise à jour à la main : remplacez les fichiers de `data/`, puis `git push`.

### Ajouter des mercuriales DAAF

Chaque samedi, la DAAF Guyane publie deux PDF : « Relevé des prix des marchés de Guyane »
(prix moyen de chaque produit, minimum, maximum, prix le plus observé) et « Marchés de Guyane :
prix des fruits et légumes » (prix par famille dans chaque marché). L'appli utilise les deux :
le premier donne le prix de chaque légume, le second l'écart de prix entre Cayenne centre,
les marchés producteurs de l'île de Cayenne, Kourou et Saint-Laurent.

1. Téléchargez les PDF des semaines voulues dans un dossier, par exemple `mercuriales_pdf/`
   (ce dossier n'est pas envoyé sur GitHub).
2. Dans le terminal de VS Code, depuis le dossier du projet :
   ```
   pip install pdfplumber
   python outils/importer_mercuriales.py mercuriales_pdf
   ```
   Le script reconnaît seul les deux types de PDF, ajoute les semaines nouvelles et ignore
   celles déjà présentes.
3. `git add data/mercuriales.json`, `git commit -m "Mercuriales"`, `git push`.

Plus il y a de semaines (idéalement depuis 2023), plus l'appli connaît la vraie saisonnalité
de chaque légume : dès 9 mois couverts, elle utilise la courbe de prix réelle mois par mois.
La correspondance entre les légumes de l'appli et les libellés DAAF est en tête du script.

## Tests automatiques

Le dossier `tests/` contient les tests de l'appli (calcul, calendrier sur téléphone, Ma ferme, comptes, visite guidée,
verrou Pro, 4 territoires). GitHub les lance tout seul à chaque `git push` (onglet *Actions* du dépôt).
Pour les lancer chez vous : `pip install -r tests/requirements.txt`, `python -m playwright install chromium`, puis
`python tests/run.py`. Détails dans `tests/README.md`.

## Limites de l'offre gratuite

- **Supabase** : 500 Mo de base (des milliers d'agriculteurs), 50 000 utilisateurs actifs par mois.
  Un projet sans aucune activité pendant 7 jours est mis en pause : il se relance en un clic.
- **Cloudflare Pages** : bande passante illimitée, 500 mises en ligne par mois.

## Sécurité

Le détail, ce qui est protégé où et les réglages à faire dans vos comptes sont dans **`SECURITY.md`**. En bref :

- La clé *anon* de `js/config.js` est publique par nature : les règles RLS de `schema.sql` garantissent que chaque compte ne lit et ne modifie que ses propres données.
- Les archives sont lisibles par tous et modifiables seulement depuis Supabase.
- Aucune clé secrète (Stripe, `service_role`) ne figure dans le dépôt : elles vivent dans les secrets Supabase.
- Une politique de sécurité du navigateur (`_headers` et balises `meta`), un script Supabase verrouillé par empreinte, et des tests qui essaient du code piégé : `python tests/run.py securite`.

## Licence

Le code est publié sous **Functional Source License 1.1 (FSL-1.1-ALv2)** : lecture, modification et usage libres, sauf pour republier le même service en concurrent ; chaque version devient Apache 2.0 au bout de 2 ans. Texte complet : `LICENSE`. Le nom et le logo SmartGarden ne sont pas concédés.
Les données de prix et de climat viennent de sources publiques (DAAF, Météo-France, NOAA) : citez-les si vous les réutilisez. Pour encaisser et tenir le service : `MONETISATION.md`.
