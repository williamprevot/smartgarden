# Connexion avec Google, Apple ou un lien par e-mail

Tout est déjà écrit dans l'appli. Il reste à créer les clés chez Google (et chez Apple si vous le voulez), à les coller dans Supabase, puis à passer deux interrupteurs dans `js/config.js`.

**Tant que `supabaseUrl` et `supabaseAnonKey` ne sont pas remplis, le bouton « Se connecter » reste caché et rien ne change.** Les boutons « Continuer avec Google » et « Continuer avec Apple » n'apparaissent que si vous mettez `auth.google` ou `auth.apple` à `true`.

Attention : ces étapes n'ont été testées ici que sur une simulation de Supabase. La première vraie connexion Google est à essayer par vous, avec un compte de test, avant d'ouvrir au public. Les écrans de Google, d'Apple et de Supabase changent de temps en temps : si un intitulé ne correspond plus, suivez le guide officiel de Supabase (supabase.com/docs, rubrique Authentication, Social Login).

## Ce que les utilisateurs verront

- Un bouton « Se connecter » en haut. Ils choisissent : Google, Apple, un lien reçu par e-mail (sans mot de passe), ou e-mail et mot de passe.
- Le pied de page : « Confidentialité » ouvre la page de confidentialité. « Supprimer mon compte » ouvre le panneau de compte : s'ils ne sont pas connectés, l'appli leur demande de se connecter d'abord, puis leur montre le bouton de suppression (deux touches pour confirmer). Sans Supabase, il mène à la page Confidentialité.
- Un bouton « Effacer les données de cet appareil » (dans la suppression et sur la page Confidentialité) pour vider ce que l'appli garde dans le téléphone.
- Une case « Contribuer aux résultats anonymes », cochée par défaut, qu'ils peuvent décocher à tout moment.

## 1. Supabase : adresses autorisées (obligatoire)

*Authentication > URL Configuration* :
- **Site URL** : l'adresse de votre appli, par exemple `https://smartgarden.prevotgw.workers.dev`.
- **Redirect URLs** : ajoutez `https://smartgarden.prevotgw.workers.dev/**` (les deux étoiles couvrent `?t=guadeloupe` et les autres territoires). Pour vos essais, ajoutez aussi `http://localhost:*/**`.

Sans cela, Google et Apple renvoient vers une page d'erreur après la connexion.

## 2. Google (gratuit)

1. Allez sur console.cloud.google.com, créez un projet « SmartGarden ».
2. *APIs et services > Écran de consentement OAuth* : type **Externe**. Nom de l'appli, votre e-mail d'assistance, et en « Domaines autorisés » votre domaine Supabase (`xxxx.supabase.co`) et celui de votre site. Gardez seulement les informations de base (e-mail, profil) : Google n'impose alors pas de vérification longue. Passez l'appli **En production** (sinon seuls les comptes de test peuvent se connecter).
3. *Identifiants > Créer des identifiants > ID client OAuth > Application Web*.
   - Origines JavaScript autorisées : l'adresse de votre site.
   - URI de redirection autorisés : `https://xxxx.supabase.co/auth/v1/callback` (remplacez `xxxx` par l'identifiant de votre projet Supabase, visible dans *Project Settings*).
4. Copiez l'**ID client** et le **Code secret du client**.
5. Supabase : *Authentication > Sign In / Providers > Google*, activez, collez les deux valeurs, enregistrez.
6. Dans `js/config.js` : `auth: { google: true, apple: false }`.

Application Android (Play Store) : l'appli ouvre la connexion dans Chrome, que Google accepte. Vérifiez-le une fois sur un vrai téléphone avec la version publiée en test interne.

## 3. Apple (facultatif, 99 USD par an)

À faire seulement si vous publiez aussi sur l'App Store : Apple impose alors de proposer « Se connecter avec Apple » dès qu'un autre service (Google) est proposé. Pour le Web et Android, Google suffit.

1. Il faut un compte *Apple Developer Program* payant.
2. developer.apple.com > *Certificates, Identifiers & Profiles* :
   - *Identifiers* : créez un **App ID** avec « Sign in with Apple ».
   - *Identifiers* : créez un **Services ID** (c'est lui, le « client ID »). Activez « Sign in with Apple », puis *Configure* : domaine `xxxx.supabase.co`, URL de retour `https://xxxx.supabase.co/auth/v1/callback`.
   - *Keys* : créez une clé avec « Sign in with Apple », téléchargez le fichier `.p8` (une seule fois), notez le **Key ID**. Notez aussi votre **Team ID** (en haut à droite du compte).
3. Apple n'a pas de « code secret » fixe : il faut le fabriquer à partir du fichier `.p8`, du Team ID, du Key ID et du Services ID. Supabase explique comment (page Login with Apple, avec un petit outil pour générer ce secret).
4. Supabase : *Authentication > Sign In / Providers > Apple*, activez, collez le Services ID et le secret.
5. Dans `js/config.js` : `auth: { google: true, apple: true }`.

**Le secret Apple expire au bout de 6 mois au maximum.** Mettez un rappel dans votre agenda : le jour où il expire, la connexion Apple s'arrête pour tout le monde jusqu'à ce que vous en recolliez un nouveau dans Supabase.

## 4. La base de données

Dans *SQL Editor*, exécutez dans cet ordre : `schema.sql`, `pro.sql`, puis **`ferme.sql`** (arbres de « Ma ferme » et résultats anonymes).

`ferme.sql` crée :
- la table `arbres` (mêmes règles que les parcelles : chacun ne voit que les siens, écrire demande le Pro, lire et supprimer restent toujours possibles) ;
- quatre fonctions de résultats regroupés : `resultats_anonymes` (récolte réelle contre prévue), `resultats_prix` (prix obtenus contre prix annoncés), `resultats_arbres` (récolte par arbre selon l'âge) et `mesures_arbres` (hauteur, tronc, ramure selon l'âge). Chaque ligne exige **au moins 3 agriculteurs différents**, ne contient aucune position ni identité, et **ignore les comptes qui ont décoché la contribution**.

Tester sur votre projet : connectez-vous avec deux ou trois comptes de test, notez des récoltes, puis dans SQL Editor lancez `select * from resultats_arbres();`. Tant qu'il y a moins de 3 agriculteurs, le résultat est vide, c'est voulu.

Ces résultats ne modifient pas le calcul de l'appli tout seuls. Ils servent à vous montrer où le modèle se trompe (par exemple « les manguiers de 6 ans donnent en moyenne 80 kg, le modèle en prévoit 120 ») pour que vous ajustiez vous-même les valeurs de départ.

## 5. Avant d'ouvrir au public

- Remplacez les `A_COMPLETER` et `CONTACT_A_COMPLETER` des pages `mentions-legales.html`, `confidentialite.html` et `cgv.html`.
- Dans *Authentication > Email Templates*, traduisez le message du lien de connexion (par défaut en anglais).
- Dans *Authentication > Rate Limits*, gardez les limites par défaut contre l'envoi massif d'e-mails.
- Pour un envoi d'e-mails fiable en production, branchez un expéditeur (SMTP) dans *Authentication > SMTP Settings* : le service par défaut de Supabase est très limité.
