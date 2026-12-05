# SmartGarden : mettre en place les abonnements

Tout est déjà écrit dans l'appli. Il reste à créer les comptes chez Supabase et Stripe, à copier quelques valeurs, puis à passer un interrupteur.
**Tant que `pro.actif` est à `false` dans `js/config.js`, rien ne change pour vos utilisateurs : tout reste ouvert.**
L'ordre des opérations, les prix, la marge et le lancement : voir `MONETISATION.md`. Les réglages de sécurité : voir `SECURITY.md`.

## Trois niveaux, trois profils

À la première ouverture, la personne choisit ce qui l'intéresse le plus. L'appli n'affiche alors que ce qu'il lui faut ; elle peut changer à tout moment dans les réglages.

| Profil | Ce qu'elle voit | Prix |
|---|---|---|
| « Je démarre » | Fiche d'un fruit ou d'un légume, calendrier annuel des plantations, climat de sa zone | **Gratuit, sans limite** |
| « Je vends » | Le niveau précédent, plus « Quoi planter » au bon moment (liste complète, tri « moins de concurrence », alertes), « Où vendre » (marchés, transport compris) et la sauvegarde en ligne | **Premier mois offert** (sans carte, à la création du compte), puis abonnement intermédiaire |
| « J’organise » | Tout ce qui précède, plus Ma ferme (parcelles de légumes ou d'arbres fruitiers, plantations, arbres sur un plan, résultats), le plan de l'année, la fiche détaillée des plantations et des arbres fruitiers | Abonnement Pro (comprend tout « Je vends ») |

« Mes arbres » et « Ma ferme » sont réunis : dans Ma ferme, chaque parcelle porte soit des légumes, soit des arbres fruitiers, soit les deux (choix à la création, modifiable ensuite). Les anciens choix « Mes arbres » sont repris comme « Ma ferme » sans rien demander.

Choisir « Je vends » ou « J’organise » ouvre la fenêtre des formules (si la personne n'y a pas encore droit). Tant que `pro.actif` est à `false`, seul « J’organise » montre un aperçu (« pendant le lancement, tout est offert »), et rien n'est vendu.

Les usages communs restent gratuits pour tous : prix, météo, carburant, méthode de calcul, sources, usage hors ligne, réglages, compte.

### Qui a droit à quoi (fonctions)

- Gratuites d'office (« Je démarre ») : `calendrier_annee`, `detail_culture`.
- « Je vends » : `liste_complete`, `tri_concurrence`, `alertes`, `marches`, `sync`.
- Pro : `plan_annuel`, `verger`, `fiche_plantation`, `ferme`.

Pour rendre une fonction gratuite : ajoutez son nom à `gratuit` dans `js/config.js`. Pour remettre une fonction gratuite dans « Je vends » : ajoutez-la à `payant`.

### Prix proposés (à ajuster)

| Formule | Au mois | À l'année |
|---|---|---|
| Je vends | 2,99 € | 29 € |
| Pro | 5,99 € | 49 € |

Ce sont des valeurs de départ, à vérifier avec de vrais agriculteurs avant d'imprimer quoi que ce soit. Le prix réellement prélevé est celui que vous créez dans Stripe : `js/config.js` ne fait que l'afficher, mettez-y les mêmes montants.

## Comment ça tient

- Le droit à une formule vit dans la table `abonnements` de Supabase (colonne `offre` : `vendeur` ou `pro`). **Seul Stripe, par la fonction `stripe-webhook`, peut la modifier** (et le déclencheur du premier mois offert, à la création du compte).
- L'appli lit sa ligne, la garde sur l'appareil et la revérifie à chaque ouverture. Sans réseau, la formule reste valable `graceJours` jours (14 par défaut) après la dernière vérification.
- Un verrou dans la page peut être contourné par quelqu'un qui sait bricoler (le code est public). Ce qui est réellement protégé, c'est la sauvegarde en ligne : les règles de la base refusent l'écriture sans formule valide (« Je vends » ou Pro pour les réglages, parcelles et plantations ; **Pro** pour les arbres).
- Le premier mois offert commence quand l'adresse e-mail est **confirmée**, et une seule fois par personne : supprimer puis recréer un compte ne redonne pas d'essai (empreinte irréversible de l'adresse gardée 2 ans, à signaler dans `confidentialite.html`, déjà fait).
- On ne retient jamais les données d'un agriculteur : si sa formule s'arrête, il peut toujours lire et récupérer sa ferme.
- Après le premier mois offert sans abonnement, la personne reste en « Je démarre » (gratuit) : elle ne perd rien de ce qu'elle a noté.

## Étapes (dans cet ordre)

### 1. Supabase
1. Votre projet existe déjà si vous avez suivi le premier guide. Sinon créez-le, puis exécutez `supabase/schema.sql` dans *SQL Editor*.
2. Exécutez ensuite `supabase/pro.sql` (même endroit, bouton *Run*), puis `supabase/ferme.sql`. Ils créent la table des abonnements, le premier mois offert, et réservent la sauvegarde en ligne aux formules payantes. On peut les relancer sans risque : les anciens abonnés Pro restent Pro.
3. Si des agriculteurs ont déjà un compte, dé-commentez le bloc « 30 jours de « Je vends » aux comptes qui existent déjà » à la fin de `pro.sql` et exécutez-le **avant** d'activer la facturation.
4. Dans *Project Settings > API*, recopiez l'URL et la clé `anon` dans `js/config.js` (jamais la clé `service_role`).
5. La gestion des comptes (création, e-mails, suppression) : voir `supabase/COMPTES.md`.

### 2. Stripe
1. Créez un compte sur stripe.com, d'abord en **mode test**.
2. *Produits* : créez deux produits, chacun avec deux prix récurrents en euros :
   - « SmartGarden Je vends » : mensuel (2,99 €) et annuel (29 €) ;
   - « SmartGarden Pro » : mensuel (5,99 €) et annuel (49 €).
   Notez les quatre identifiants `price_…`.
3. *Paramètres > Portail client* : activez-le (changer de carte, voir les factures, résilier). Pour permettre de passer de « Je vends » à Pro sans repayer deux fois, activez aussi « Les clients peuvent changer de forfait » et ajoutez les quatre prix.
4. *Paramètres > Informations publiques* : renseignez l'adresse de vos conditions de vente (`https://votre-site/cgv.html`), nécessaire pour la case d'acceptation au paiement.
5. **Moyens de paiement** : voir plus bas.
6. TVA : voir plus bas.

### 3. Les fonctions
Avec l'outil Supabase en ligne de commande (`npm i -g supabase`, puis `supabase login` et `supabase link`) :

```
supabase secrets set STRIPE_SECRET_KEY=sk_test_... SITE_URL=https://votre-site \
  STRIPE_PRICE_VENDEUR_MOIS=price_... STRIPE_PRICE_VENDEUR_AN=price_... \
  STRIPE_PRICE_MOIS=price_... STRIPE_PRICE_AN=price_...
supabase functions deploy create-checkout
supabase functions deploy billing-portal
supabase functions deploy delete-account
supabase functions deploy stripe-webhook --no-verify-jwt
```

Pour essayer depuis votre ordinateur (page ouverte sur `localhost`), ajoutez `ALLOW_LOCALHOST=1` aux secrets ; **retirez-le avant d'ouvrir au public** (`supabase secrets unset ALLOW_LOCALHOST`).

`STRIPE_PRICE_MOIS` et `STRIPE_PRICE_AN` sont les deux prix de **Pro** (noms gardés pour ne pas casser une installation existante). `SITE_URL` est l'adresse exacte du site, sans `/` à la fin (par exemple `https://smartgarden.prevotgw.workers.dev`).

Puis, dans Stripe, *Développeurs > Webhooks > Ajouter un point de terminaison* :
- adresse : `https://<votre-projet>.supabase.co/functions/v1/stripe-webhook`
- événements : `checkout.session.completed`, `customer.subscription.created`, `customer.subscription.updated`, `customer.subscription.deleted`
- recopiez le « secret de signature » `whsec_…` :

```
supabase secrets set STRIPE_WEBHOOK_SECRET=whsec_...
```

### 4. Essayer en mode test, sans argent réel
1. Dans `js/config.js`, passez `pro.actif` à `true` (sur une copie du site, pas sur le site en ligne).
2. Créez un compte dans l'appli et confirmez l'e-mail : vous avez le premier mois offert de « Je vends ». (Supprimez ce compte puis recréez-le avec la même adresse : vous ne devez **pas** avoir un deuxième essai.)
3. Pour tester l'achat, dans Supabase *Table Editor > abonnements*, mettez `periode_fin` à hier pour votre ligne, puis rechargez l'appli : les verrous reviennent.
4. Choisissez une formule, payez avec la carte de test `4242 4242 4242 4242` (date future, code au choix). Au retour, l'appli affiche « Votre abonnement est actif ».
5. Vérifiez que la ligne `abonnements` est passée à `active` avec la bonne `offre`, que « Gérer mon abonnement » ouvre le portail Stripe, et qu'une résiliation fait apparaître « Résilié : accès jusqu'au… ».
6. Testez « Supprimer mon compte » avec un abonnement de test en cours : l'abonnement doit être résilié dans Stripe et le compte disparaître de Supabase.

### 5. Passer en réel
1. Dans Stripe, activez votre compte (identité, compte bancaire), puis refaites les étapes 2 et 3 avec les clés **live** (`sk_live_…`, nouveaux `price_…`, nouveau webhook).
2. Complétez `cgv.html` et `mentions-legales.html` (cherchez `A_COMPLETER`), et `confidentialite.html` (cherchez `CONTACT_A_COMPLETER`). Faites relire les conditions de vente.
3. Mettez `pro.actif: true` dans `js/config.js` du site en ligne.

## Moyens de paiement : carte, Apple Pay, Google Pay, PayPal

Tout passe par la page de paiement Stripe : l'appli ne manipule jamais de numéro de carte, et il n'y a rien à programmer pour ajouter un moyen de paiement. La fonction `create-checkout` n'impose aucune liste : Stripe affiche ce que vous avez activé dans *Paramètres > Moyens de paiement*.

| Moyen | Comment l'avoir |
|---|---|
| Carte bancaire | Actif d'office. |
| Apple Pay | S'affiche tout seul sur un iPhone, un iPad ou un Mac (Safari) qui a une carte dans Wallet. Rien à régler pour la page de paiement hébergée par Stripe. |
| Google Pay | S'affiche tout seul sur Chrome et sur Android avec une carte enregistrée chez Google. |
| PayPal | À activer dans *Paramètres > Moyens de paiement > PayPal* (il faut lier un compte PayPal professionnel ; Stripe peut demander une validation). Stripe le propose pour les abonnements, en euros, pour une entreprise établie en France. Vérifiez dans votre tableau de bord qu'il est bien disponible pour votre compte. |

Ne pas confondre **Google Pay** (un moyen de payer, gratuit à brancher, via Stripe) et **Google Play Billing** (le système de paiement imposé par Google pour les achats faits *dans une application distribuée sur le Play Store*, avec commission). Tant que l'appli est utilisée comme site (ou comme appli installée depuis le navigateur), Google Pay suffit. Si vous la publiez un jour sur le Play Store, Google demande en principe Play Billing pour les abonnements : c'est pourquoi l'achat est **masqué dans l'application du Play Store** (`achatDansTWA: false`), et la personne s'abonne alors depuis le site.

Dans l'appli, les moyens sont écrits en texte simple (pas de logos). Pour changer la phrase affichée, modifiez `moyens` dans `js/config.js`.

## À savoir avant d'ouvrir

- **TVA.** Les prix sont à vérifier selon le territoire du client (régimes différents selon la Guyane, la Martinique, la Guadeloupe et La Réunion). Faites confirmer par votre comptable. Si vous utilisez Stripe Tax, mettez `STRIPE_TAX=1` dans les secrets après l'avoir configuré.
- **Statut de l'éditeur.** Pour vendre, il faut un statut (par exemple micro-entreprise) avec un numéro SIRET, à inscrire dans les mentions légales et les conditions de vente.
- **Suppression de compte.** La personne supprime son compte depuis « Mon compte ». S'il y a un abonnement Stripe en cours, la fonction `delete-account` le résilie d'abord (sans nouveau prélèvement), puis efface le compte. Si Stripe refuse, le compte n'est pas supprimé et l'appli le dit. Le client et les factures restent chez Stripe (obligation comptable).
- **Changer de formule.** De « Je vends » à Pro (ou l'inverse) : « Gérer mon abonnement » ouvre le portail Stripe, où la personne modifie son abonnement (réglage de l'étape 2.3).
- **Les fonctions n'ont pas pu être exécutées dans mon environnement** (pas de réseau vers Stripe ni Supabase). Le code est vérifié pour la syntaxe et la logique d'accès a été testée sur un faux serveur, mais faites le parcours complet en mode test avant d'ouvrir.
