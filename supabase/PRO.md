# SmartGarden Pro : mettre en place l'abonnement

Tout est déjà écrit dans l'appli. Il reste à créer les comptes chez Supabase et Stripe, à copier quelques valeurs, puis à passer un interrupteur.
**Tant que `pro.actif` est à `false` dans `js/config.js`, rien ne change pour vos utilisateurs : tout reste ouvert.**

## Ce qui est gratuit, ce qui est Pro

| Gratuit | Pro |
|---|---|
| Les 3 meilleurs légumes de la semaine, avec leur gain, leur récolte, où les vendre et la lune | Liste complète des légumes rentables, tri « moins de concurrence » |
| Prix, météo, carburant ; méthode de calcul, sources et mise à jour (liens du pied de page, ouverts à tous) | Alertes marché saturé et légumes à éviter |
| Usage hors ligne, réglages, compte | Où vendre (comparaison des marchés, transport compris) |
| Détails de mes fruits et légumes : le menu, la fiche d'identité de chaque culture (nom botanique, famille, origine ; usages, multiplication, conditions idéales au toucher) | Détails de mes fruits et légumes : quand planter, ce que ça rapporte, Voisins et rotation, Tous les chiffres (dont les chiffres de référence : durée, rendement, prix, travail, pertes) et Ajuster à ma ferme (fiche détaillée d'un légume ; pour un fruit, la fiche détaillée de l'arbre). « Où vendre » est une section à part, dont le menu suit le choix |
| | Plan de l'année, calendrier annuel des plantations |
| | Ma ferme : parcelles, cultures, récoltes et ventes, arbres sur un plan, résultats comparés aux prévisions |
| | Fiche détaillée de chaque plantation : cultures associées, écartement, orientation, exposition au soleil, prix de vente comparé à celui de l'appli |
| | Sauvegarde en ligne sur tous les appareils |

Pour rendre une fonction gratuite, ajoutez son nom à `gratuit` dans `js/config.js`, par exemple `gratuit: ['ferme']`. Les noms possibles sont écrits à côté (dont `fiche_plantation`, qui garde les détails de plantation et les prix comparés).

Prix proposés pour départ : 5,99 € par mois ou 49 € par an, essai de 14 jours sans carte à la création du compte. À vérifier avec de vrais agriculteurs avant d'imprimer quoi que ce soit.

## Comment ça tient

- Le droit « Pro » vit dans la table `abonnements` de Supabase. **Seul Stripe, par la fonction `stripe-webhook`, peut la modifier.**
- L'appli lit sa ligne, la garde sur l'appareil et la revérifie à chaque ouverture. Sans réseau, le Pro reste valable `graceJours` jours (14 par défaut) après la dernière vérification.
- Un verrou dans la page peut être contourné par quelqu'un qui sait bricoler. Ce qui est réellement protégé, c'est la sauvegarde en ligne : les règles de la base (`supabase/pro.sql`) refusent l'écriture sans abonnement valide.
- On ne retient jamais les données d'un agriculteur : si son Pro s'arrête, il peut toujours lire et récupérer sa ferme.

## Étapes (dans cet ordre)

### 1. Supabase
1. Votre projet existe déjà si vous avez suivi le premier guide. Sinon créez-le, puis exécutez `supabase/schema.sql` dans *SQL Editor*.
2. Exécutez ensuite `supabase/pro.sql` (même endroit, bouton *Run*). Il crée la table des abonnements, la règle de l'essai gratuit et réserve la sauvegarde en ligne au Pro.
3. Si des agriculteurs ont déjà un compte, dé-commentez le bloc « 30 jours de Pro aux comptes qui existent déjà » à la fin du fichier et exécutez-le **avant** d'activer la facturation.
4. Dans *Project Settings > API*, recopiez l'URL et la clé `anon` dans `js/config.js` (jamais la clé `service_role`).

### 2. Stripe
1. Créez un compte sur stripe.com, d'abord en **mode test**.
2. *Produits* : créez « SmartGarden Pro » avec deux prix récurrents en euros : mensuel (5,99 €) et annuel (49 €). Notez les deux identifiants `price_…`.
3. *Paramètres > Portail client* : activez-le (changer de carte, voir les factures, résilier).
4. *Paramètres > Informations publiques* : renseignez l'adresse de vos conditions de vente (`https://votre-site/cgv.html`), nécessaire pour la case d'acceptation au paiement.
5. TVA : voir plus bas.

### 3. Les trois fonctions
Avec l'outil Supabase en ligne de commande (`npm i -g supabase`, puis `supabase login` et `supabase link`) :

```
supabase secrets set STRIPE_SECRET_KEY=sk_test_... STRIPE_PRICE_MOIS=price_... STRIPE_PRICE_AN=price_... SITE_URL=https://votre-site
supabase functions deploy create-checkout
supabase functions deploy billing-portal
supabase functions deploy stripe-webhook --no-verify-jwt
```

`SITE_URL` est l'adresse exacte du site, sans `/` à la fin (par exemple `https://smartgarden.prevotgw.workers.dev`).

Puis, dans Stripe, *Développeurs > Webhooks > Ajouter un point de terminaison* :
- adresse : `https://<votre-projet>.supabase.co/functions/v1/stripe-webhook`
- événements : `checkout.session.completed`, `customer.subscription.created`, `customer.subscription.updated`, `customer.subscription.deleted`
- recopiez le « secret de signature » `whsec_…` :

```
supabase secrets set STRIPE_WEBHOOK_SECRET=whsec_...
```

### 4. Essayer en mode test, sans argent réel
1. Dans `js/config.js`, passez `pro.actif` à `true` (sur une copie du site, pas sur le site en ligne).
2. Créez un compte dans l'appli : vous avez l'essai de 14 jours.
3. Pour tester l'achat, dans Supabase *Table Editor > abonnements*, mettez `periode_fin` à hier pour votre ligne, puis rechargez l'appli : les verrous reviennent.
4. Touchez « Passer à Pro », payez avec la carte de test `4242 4242 4242 4242` (date future, code au choix). Au retour, l'appli affiche « Votre abonnement est actif ».
5. Vérifiez que la ligne `abonnements` est passée à `active`, que « Gérer mon abonnement » ouvre le portail Stripe, et qu'une résiliation fait apparaître « Résilié : accès jusqu'au… ».

### 5. Passer en réel
1. Dans Stripe, activez votre compte (identité, compte bancaire), puis refaites les étapes 2 et 3 avec les clés **live** (`sk_live_…`, nouveaux `price_…`, nouveau webhook).
2. Complétez `cgv.html` et `mentions-legales.html` (cherchez `A_COMPLETER`), et `confidentialite.html` (cherchez `CONTACT_A_COMPLETER`). Faites relire les conditions de vente.
3. Mettez `pro.actif: true` dans `js/config.js` du site en ligne.

## À savoir avant d'ouvrir

- **TVA.** Les prix sont à vérifier selon le territoire du client (taux différents selon la Guyane, la Martinique, la Guadeloupe et La Réunion). Faites confirmer par votre comptable. Si vous utilisez Stripe Tax, mettez `STRIPE_TAX=1` dans les secrets après l'avoir configuré.
- **Statut de l'éditeur.** Pour vendre, il faut un statut (par exemple micro-entreprise) avec un numéro SIRET, à inscrire dans les mentions légales et les conditions de vente.
- **Application du Play Store.** Google impose en principe son propre système de paiement (Google Play Billing) pour les abonnements vendus dans une appli distribuée sur le Play Store, avec une commission. C'est pourquoi l'achat est **masqué dans l'application du Play Store** (`achatDansTWA: false`) : on y reconnaît le Pro, mais on ne le vend pas. Commencez donc par vendre sur le site (PWA). Intégrer Google Play Billing est un chantier à part, à faire plus tard.
- **Suppression de compte.** Un compte avec un abonnement payant en cours ne peut pas être supprimé : l'appli demande d'abord de résilier. Cela évite de continuer à prélever quelqu'un qui n'a plus de compte.
- **Cartes bancaires.** SmartGarden ne voit jamais les numéros de carte : tout passe par la page Stripe.
- **Les fonctions n'ont pas pu être exécutées dans mon environnement** (pas de réseau vers Stripe ni Supabase). Le code est vérifié pour la syntaxe et la logique d'accès a été testée sur un faux serveur, mais faites le parcours complet en mode test avant d'ouvrir.
