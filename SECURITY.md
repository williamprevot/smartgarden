# Sécurité de SmartGarden

## Signaler une faille

Écrivez à **A_COMPLETER (adresse e-mail)**, ou sur GitHub : onglet *Security* > *Report a vulnerability* (le signalement reste privé).
Merci de ne pas publier la faille avant qu'elle soit corrigée. Ne testez jamais sur les comptes d'autres personnes.

## Un code public est-il un risque ?

Le code lisible par tous n'est pas ce qui protège une application web : un navigateur reçoit de toute façon tout le JavaScript, public ou non.
Ce qui compte, c'est qu'**aucun secret ne soit dans le code** et que **les règles se trouvent sur le serveur**.

| Ce qui se voit dans le dépôt | Danger ? | Pourquoi |
|---|---|---|
| La clé « anon » Supabase (dans `js/config.js`) | Non | Publique par conception. Elle n'ouvre que ce que les règles de la base (RLS) autorisent : chacun ne voit que ses lignes. |
| Les règles SQL, les fonctions Stripe | Non | Leur sécurité vient des secrets et des règles, pas de leur discrétion. |
| La clé `service_role`, la clé secrète Stripe, le secret du webhook | **Oui** | Ne sont **jamais** dans le dépôt : seulement dans les secrets Supabase (`supabase secrets set`). `.gitignore` exclut les fichiers `.env`. |
| Les verrous de l'appli (formules) | Contournables | Quelqu'un peut les désactiver dans son navigateur, comme dans toute appli web. |

Ce que le **serveur** fait respecter, même si quelqu'un modifie l'appli :

| Fonction | Appliqué par | Formule |
|---|---|---|
| Sauvegarde en ligne (réglages, parcelles, plantations) | Règles de la base (`est_vendeur()`) | Je vends ou Pro, essai compris |
| Arbres en ligne | Règles de la base (`est_pro()`) | Pro |
| Compte, abonnement, paiement | Stripe + fonctions Supabase | Selon le tarif payé |
| Essai d'un mois | Base : une fois par adresse confirmée | Je vends |

Ce que le navigateur calcule seul (fiches, calendrier, prix, plan) reste copiable. C'est pourquoi le modèle vend le **service** (comptes, sauvegarde,
mises à jour des données, assistance) et pourquoi la licence (`LICENSE`) interdit de revendre le même service concurrent. Voir `MONETISATION.md`.

## Protections en place

**Navigateur**
- Politique de sécurité du contenu (CSP) dans chaque page et dans `_headers` : aucun script en ligne, aucun `eval`, scripts seulement de ce site et de jsDelivr, connexions seulement à ce site et à Supabase, aucun cadre (iframe) autorisé.
- Le script Supabase est verrouillé sur une version exacte avec une empreinte SRI : un fichier modifié sur le CDN serait refusé (`python outils/verrouiller_supabase.py <version>` pour changer de version).
- Tout texte saisi par une personne (noms de parcelles, d'arbres, notes) est échappé avant d'être affiché ; un test l'essaie avec du code piégé (`python tests/run.py securite`).
- En-têtes `_headers` : HTTPS imposé, pas de devinette de type de fichier, pas d'affichage dans un cadre, géolocalisation limitée à ce site, caméra et micro coupés.

**Base de données (Supabase)**
- Règles RLS sur toutes les tables ; l'abonnement ne peut être écrit que par le serveur ; personne ne peut s'accorder une formule.
- Taille maximale d'une ligne (50 ko) et 5 000 lignes par table et par compte : un compte ne peut pas remplir la base.
- Résultats anonymes : au moins 3 agriculteurs différents, médiane (pas moyenne), valeurs absurdes écartées, refus de partage respecté.
- Essai gratuit : seulement après confirmation de l'adresse, une seule fois par personne (empreinte irréversible de l'adresse gardée 2 ans).
- Suppression de compte refusée tant qu'un abonnement payant court (sinon la carte serait encore débitée).

**Paiement (Stripe)**
- Webhook : signature vérifiée, état relu chez Stripe (l'ordre d'arrivée des événements ne compte plus), tarif inconnu refusé (jamais d'accès « par défaut »), erreurs d'écriture renvoyées à Stripe qui réessaie (jamais un client qui paie sans accès, en silence).
- Paiement ouvert seulement avec une adresse e-mail confirmée ; un seul client Stripe par compte (clé d'idempotence).
- Les fonctions n'acceptent les appels du navigateur que depuis `SITE_URL`.
- Aucune donnée de carte ne passe par SmartGarden : tout se fait sur la page Stripe.

## À régler dans vos comptes

Ces réglages sont dans vos tableaux de bord : je ne peux pas les faire à votre place.

- **GitHub** : double authentification sur votre compte ; *Settings* > *Code security* : activer *Secret scanning*, *Push protection* et *Dependabot alerts* (gratuit pour un dépôt public). La protection de la branche `main` bloquerait les envois automatiques des données : gardez-la sans, mais n'acceptez que votre propre compte comme auteur.
- **Supabase** (*Authentication*) : confirmation de l'e-mail **activée** ; longueur minimale du mot de passe **10** ; protection contre les mots de passe divulgués si votre formule l'offre ; **CAPTCHA** (Cloudflare Turnstile, gratuit) sur l'inscription et la connexion pour freiner les comptes fabriqués en série ; limites de débit des e-mails vérifiées ; service d'envoi d'e-mails à vous (SMTP) ; *Redirect URLs* limitées à votre site ; fournisseurs de connexion inutilisés désactivés ; double authentification sur votre compte Supabase.
- **Stripe** : double authentification ; d'abord le **mode test** ; secrets uniquement dans Supabase ; Radar (anti-fraude) laissé actif ; 3D Secure laissé sur « si requis ».
- **Cloudflare** : double authentification ; *Bot Fight Mode* activé ; *Always Use HTTPS* activé.
- **Sauvegardes** : Supabase fait des copies automatiques selon votre formule ; exportez la base une fois par mois tant que vous êtes sur l'offre gratuite.

## Limites connues

- Les polices viennent de Google Fonts : l'adresse IP du visiteur est transmise à Google. Héberger les polices vous-même règle cela (et accélère le mode hors connexion).
- Le script Supabase vient de jsDelivr (verrouillé par empreinte). Une copie dans `js/` supprimerait cette dépendance.
- Pas de limitation de débit propre aux fonctions Stripe : Supabase et Stripe en appliquent chacun une, c'est suffisant au démarrage.
- L'anonymat des résultats repose sur un seuil de 3 agriculteurs : sur un petit territoire, relevez-le à 5 dans `ferme.sql`.
- Les fonctions Stripe et Supabase ont été vérifiées sur un faux Stripe et une vraie base PostgreSQL, pas sur vos comptes : le parcours complet en mode test (`MONETISATION.md`, étape 5) est obligatoire avant d'encaisser.
