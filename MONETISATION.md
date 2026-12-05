# Commencer à encaisser

SmartGarden est prêt techniquement : trois niveaux, essai d'un mois, Stripe, suppression de compte. Il reste à ouvrir les comptes et à tester.
Les commandes exactes sont dans `supabase/PRO.md` ; ce guide donne l'**ordre** et les **décisions**.

## Le principe : on ne vend pas le code, on vend le service

Le code est lisible par tous (voir `SECURITY.md`) : n'importe qui peut copier les fiches et les calculs. Ce que personne ne peut copier, c'est :

- vos **comptes et la sauvegarde en ligne** (protégés par la base, pas par l'appli) ;
- les **données tenues à jour** chaque semaine (prix DAAF, météo, carburant) et leur relecture ;
- les **résultats anonymes** des autres fermes (plus il y a d'agriculteurs, plus ils valent) ;
- la **confiance locale** : un nom, une personne qui répond, des conseils pour la Guyane.

La licence `LICENSE` (FSL 1.1) laisse chacun lire, modifier et utiliser le code pour lui-même, mais interdit de le publier comme service concurrent pendant 2 ans par version, puis le code devient Apache 2.0.
Ce n'est pas de l'« open source » au sens strict avant ces 2 ans (on dit *source-available*). Si l'étiquette open source compte plus pour vous que la protection commerciale, AGPL-3.0 est l'autre choix courant : tout concurrent qui héberge doit alors publier ses modifications, mais il peut vendre le même service. Faites relire ce choix par un juriste (je ne le suis pas).
Remplacez `A_COMPLETER` dans `LICENSE` par votre nom ou celui de votre société. Le nom et le logo « SmartGarden » ne sont pas concédés par la licence.

## Les 6 étapes

**1. Statut et banque (1 à 3 semaines, le plus long).**
Micro-entreprise ou société, numéro SIRET, compte bancaire professionnel. Le compte Stripe demande votre identité et votre IBAN.
*TVA* : selon impots.gouv.fr, la TVA n'est pas applicable en Guyane (ni à Mayotte) ; une entreprise établie en Guyane qui facture un particulier n'a pas de TVA à ajouter. Pour des clients professionnels d'un autre territoire, demandez à votre comptable. Laissez `STRIPE_TAX` désactivé tant que ce point n'est pas confirmé.

**2. Pages légales (1 soirée).**
Remplacez les `A_COMPLETER` et `CONTACT_A_COMPLETER` de `mentions-legales.html`, `cgv.html`, `confidentialite.html`. Faites relire les conditions de vente (droit de rétractation de 14 jours, déjà prévu au paiement).

**3. Supabase (30 minutes).**
Lancez dans l'ordre `schema.sql`, `archives_initiales.sql`, `pro.sql`, `ferme.sql` (relançables sans risque). Copiez l'URL et la clé anon dans `js/config.js`. Réglez *Authentication* comme dans `SECURITY.md` : confirmation de l'e-mail, mot de passe de 10 caractères, CAPTCHA, SMTP.

**4. Stripe en mode test (1 heure).**
Créez les deux produits et leurs quatre prix (valeurs proposées ci-dessous), activez PayPal et le portail client avec changement de formule, collez les quatre identifiants de prix dans les secrets Supabase, déployez les quatre fonctions, ajoutez le webhook. `supabase/PRO.md` donne chaque commande.

**5. Le parcours complet en mode test (1 heure, obligatoire).**
Avec `pro.actif: true` sur une copie de test :
1. créer un compte, confirmer l'e-mail : l'essai d'un mois apparaît ;
2. supprimer ce compte puis le recréer avec la même adresse : **pas** de deuxième essai ;
3. payer avec la carte `4242 4242 4242 4242` : la formule passe à active ;
4. payer avec `4000 0027 6000 3184` (3D Secure) : l'écran d'authentification s'ouvre ;
5. payer avec `4000 0000 0000 0002` (carte refusée) : Stripe affiche le refus et aucune formule n'est accordée ;
6. changer de formule et résilier depuis « Gérer mon abonnement » ;
7. supprimer le compte en cours d'abonnement : l'abonnement est résilié chez Stripe, aucun nouveau prélèvement.
Regardez *Stripe > Développeurs > Webhooks* : chaque événement doit montrer une réponse 200.

**6. Passage en réel.**
Remplacez les clés et les prix de test par ceux du mode réel (mêmes noms de secrets), recréez le webhook en mode réel, mettez `pro.actif: true` dans `js/config.js` du site en ligne, faites **un vrai paiement de 1 € avec votre propre carte** (remboursez-le), puis ouvrez au public.

## Prix et marge

Prix proposés (à valider) et ce qu'il reste après les frais Stripe pour une carte standard européenne (1,5 % + 0,25 €, plus 0,7 % de Stripe Billing, d'après stripe.com/fr/pricing, à revérifier ; PayPal et les cartes premium coûtent plus) :

| Formule | Prix | Frais | Reste |
|---|---|---|---|
| Je vends, au mois | 2,99 € | 0,32 € (11 %) | 2,67 € |
| Je vends, à l'année | 29 € | 0,89 € (3 %) | 28,11 € |
| Pro, au mois | 5,99 € | 0,38 € (6 %) | 5,61 € |
| Pro, à l'année | 49 € | 1,33 € (3 %) | 47,67 € |

La part fixe de 0,25 € pèse lourd sur 2,99 € : mettez l'abonnement **annuel en avant** (déjà le cas dans l'écran de choix) et laissez le mensuel pour rassurer.
Pour atteindre 500 € nets par mois, il faut environ 125 abonnés Pro à l'année ou 190 abonnés « Je vends » au mois. Soyez réaliste : visez d'abord 20 fermes qui paient et vous recommandent, avant d'optimiser le prix.

## Premiers clients

- **Offre fondateur** : créez dans Stripe un code promotion (*Produits > Codes promotionnels*), par exemple 50 % pendant 12 mois pour les 30 premières fermes. Le champ « code promo » est déjà dans la page de paiement.
- **Passer par ceux qui connaissent déjà les agriculteurs** : chambre d'agriculture, coopératives, groupements de producteurs, associations de maraîchers, groupes WhatsApp, radio locale. Une démonstration de 10 minutes sur un téléphone vaut plus qu'une annonce.
- **Vente groupée** : proposez aux coopératives une formule pour tous leurs membres (un seul paiement). C'est souvent plus facile que de convaincre 100 personnes une par une.
- **Demandez un avis** après la première récolte notée dans l'appli : un témoignage d'un voisin convainc mieux que tout texte.
- **Les trois autres territoires** (Guadeloupe, Martinique, La Réunion) sont déjà dans l'appli : c'est un marché de plus avec le même code.

## Après le lancement

Chaque semaine, 10 minutes : *Stripe > Tableau de bord* (revenus mensuels récurrents, nouveaux abonnés, résiliations), nombre de comptes en essai qui n'ont pas payé, et messages reçus. Si moins de 10 % des essais deviennent payants, le problème est dans le premier mois (ce que la personne a vu et fait), pas dans le prix.
