# Connexion rapide avec Google et Apple, et liste des abonnés

Dans « Mon compte », l'agriculteur voit trois façons de créer son compte :

1. **Continuer avec Google** : un clic, sans mot de passe à inventer.
2. **Continuer avec Apple** : pareil, pour les iPhone. Apple permet de cacher son adresse e-mail.
3. **Ou avec votre adresse e-mail** : la méthode classique, toujours là en secours.

Une case à cocher, décochée au départ, demande s'il veut recevoir les nouvelles de SmartGarden. Vous retrouvez tous les inscrits dans votre base Supabase.

Ne donnez jamais vos codes secrets (Google, Apple, Supabase) à personne, ni à Claude. Collez-les vous-même dans les pages indiquées.

## 0. La base Supabase

Si elle n'est pas encore créée, suivez d'abord l'étape 2 du README. Ensuite :

1. Ouvrez `js/config.js` et collez l'adresse de votre projet et la clé « anon » (Supabase > Project Settings > API). Jamais la clé « service_role ».
2. Supabase > SQL Editor > New query : collez la partie **« 6. Abonnés »** de `supabase/schema.sql`, puis « Run ».
3. Supabase > Authentication > URL Configuration :
   1. **Site URL** : l'adresse de votre site, par exemple `https://smartgarden.pages.dev`.
   2. **Redirect URLs** : ajoutez la même adresse suivie de `/**`.

## 1. Google (gratuit, une vingtaine de minutes)

1. Allez sur <https://console.cloud.google.com> avec le compte Google de SmartGarden et créez un projet « SmartGarden ».
2. Ouvrez « API et services », puis l'écran de consentement OAuth (Google l'appelle parfois « Google Auth Platform »). Remplissez :
   1. type d'utilisateurs : **Externe** ;
   2. nom de l'appli : SmartGarden, e-mail d'assistance, logo `img/icon-512.png` ;
   3. domaine autorisé : celui de votre site ;
   4. lien vers la page de confidentialité : `https://VOTRE-SITE/confidentialite.html` ;
   5. accès demandés : seulement `email`, `profile` et `openid`.
   Passez ensuite l'appli « En production », sinon seuls les testeurs pourront se connecter.
3. Ouvrez « Identifiants », puis « Créer des identifiants » et « ID client OAuth », type **Application Web**.
   1. Origines JavaScript autorisées : `https://VOTRE-SITE`.
   2. URI de redirection autorisés : l'adresse « Callback URL » affichée dans Supabase > Authentication > Providers > Google. Elle ressemble à `https://VOTRE-PROJET.supabase.co/auth/v1/callback`.
4. Google vous donne un **ID client** et un **code secret**. Dans Supabase > Authentication > Providers > Google, activez Google, collez les deux, enregistrez.

## 2. Apple (compte Apple Developer obligatoire, 99 $ par an)

C'est le même compte que pour publier sur l'App Store : voir `GUIDE-APP-STORE.md`.

1. Sur <https://developer.apple.com>, ouvrez Certificates, Identifiers & Profiles, puis Identifiers. Créez un **App ID** `fr.smartgarden.guyane` en cochant « Sign in with Apple ».
2. Toujours dans Identifiers, créez un **Services ID**, par exemple `fr.smartgarden.guyane.web`. Cochez « Sign in with Apple », puis « Configure » :
   1. domaines : votre site et `VOTRE-PROJET.supabase.co` ;
   2. Return URL : `https://VOTRE-PROJET.supabase.co/auth/v1/callback`.
3. Dans Keys, créez une clé avec « Sign in with Apple ». Téléchargez le fichier `.p8` : Apple ne le donne qu'une fois, rangez-le avec la clé du Play Store. Notez le **Key ID** et votre **Team ID** (affiché en haut à droite du compte).
4. Dans Supabase > Authentication > Providers > Apple, activez Apple :
   1. Client IDs : le Services ID (ajoutez plus tard l'App ID de l'appli iPhone, séparé par une virgule) ;
   2. Secret Key : un code fabriqué à partir du fichier `.p8`, du Key ID et du Team ID. La page d'aide Supabase « Login with Apple » explique comment le fabriquer.
5. **Ce code expire tous les 6 mois.** Mettez un rappel dans votre agenda pour le refaire, sinon la connexion Apple s'arrête.
6. Pour écrire aux personnes qui ont caché leur adresse, déclarez l'adresse d'envoi de vos nouvelles dans votre compte Apple Developer (rubrique « Sign in with Apple for Email Communication »). Sinon, Apple ne fera pas suivre vos messages.

## 3. Essayer

1. Sur ordinateur, ouvrez votre site, touchez « Se connecter », puis « Continuer avec Google ». Vous revenez sur le site, et « Mon compte » affiche « Connecté avec … (compte Google) ».
2. Faites la même chose avec Apple.
3. Dans l'appli Android du test fermé, la connexion s'ouvre dans Chrome puis revient dans l'appli. Vérifiez-le avec un testeur.

## 4. Voir vos abonnés

Dans Supabase > Table Editor, ouvrez la vue **`abonnes`**. Vous pouvez aussi taper, dans SQL Editor :

```sql
select * from abonnes order by inscrit_le desc;
```

Pour chaque compte, vous voyez :

1. l'adresse e-mail et le nom ;
2. comment il s'est inscrit (`google`, `apple` ou `email`) ;
3. la date d'inscription et la dernière visite ;
4. s'il accepte les nouvelles ;
5. la commune, la surface et la façon de cultiver qu'il a choisies.

Pour compter les inscrits : `select count(*) from abonnes;`. Pour garder seulement ceux qui acceptent les nouvelles : `select * from abonnes where accepte_les_nouvelles;`.

Le bouton d'export de Supabase donne un fichier CSV que vous ouvrez dans Excel. Seul vous, connecté à Supabase, voyez cette liste : l'appli ne peut pas la lire.

## 5. Envoyer les nouvelles

1. Écrivez seulement à ceux qui ont coché la case (`accepte_les_nouvelles`). C'est la règle du RGPD.
2. Utilisez un outil d'envoi d'e-mails qui ajoute un lien de désinscription, par exemple Brevo ou Mailchimp. Importez-y le fichier CSV filtré.
3. Si quelqu'un se désinscrit dans l'outil, ne lui écrivez plus, même s'il reste coché dans Supabase.
4. Ajoutez votre adresse de contact dans `confidentialite.html` (les deux `CONTACT_A_COMPLETER`) avant de lancer l'appli.
