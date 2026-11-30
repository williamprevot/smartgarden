# Publier SmartGarden sur le Google Play Store

SmartGarden est une appli web installable. Pour le Play Store, on l'emballe dans une petite appli Android
(« Trusted Web Activity ») qui ouvre le site en plein écran. Avantage : chaque `git push` met l'appli à jour
pour tout le monde, sans repasser par le Play Store.

Comptez une heure de travail, puis **au moins 14 jours** de test fermé (règle de Google pour les nouveaux comptes).

## 0. Avant de commencer

1. Ouvrez `confidentialite.html` et remplacez les deux `CONTACT_A_COMPLETER` par votre adresse e-mail de contact.
2. Si les comptes Supabase sont activés : dans Supabase > *SQL Editor*, collez la partie
   **« 5. Suppression du compte »** de `supabase/schema.sql`, puis *Run*. Sans elle, le bouton
   « Supprimer mon compte » ne marche pas, et Google exige ce bouton quand une appli permet de créer un compte.
3. Mettez cette version en ligne (`git add .`, `git commit`, `git push`).
4. Vérifiez sur votre téléphone, dans Chrome :
   - l'adresse `https://VOTRE-SITE/manifest.webmanifest` s'ouvre ;
   - le bouton **« Installer l'appli »** apparaît en haut de la page et installe bien l'appli.

## 1. Créer votre compte développeur Google Play

1. Allez sur <https://play.google.com/console> avec le compte Google qui gérera l'appli.
2. Choisissez un compte **personnel** (ou **organisation** si vous avez une société et un numéro D-U-N-S).
3. Payez les frais d'inscription : **25 $ une seule fois**.
4. Google vérifie votre identité (pièce d'identité, téléphone, adresse) : cela peut prendre quelques jours.

## 2. Fabriquer le paquet Android avec PWABuilder (gratuit)

1. Allez sur <https://www.pwabuilder.com>, entrez l'adresse de votre appli en ligne, puis *Start*.
2. PWABuilder note votre appli : le manifeste, le service worker et les icônes doivent être au vert.
3. *Package for stores* > **Android** > *Generate package*. Dans les options :
   - **Package ID** : un identifiant unique et définitif, par exemple `fr.smartgarden.guyane`.
     Il ne pourra plus jamais changer.
   - **App name** : `SmartGarden Guyane`. **Launcher name** : `SmartGarden`.
   - **Version code** : `1`. **Version name** : `1.0.0`.
   - **Signing key** : *Create new*. Remplissez nom, organisation, pays (`GF` ou `FR`).
4. Téléchargez le zip. Il contient :
   - `*.aab` : le fichier à envoyer au Play Store ;
   - `signing.keystore` et `signing-key-info.txt` : **votre clé de signature. Gardez-les précieusement,
     en dehors du dépôt GitHub** (clé USB et gestionnaire de mots de passe). Sans eux, impossible de publier une mise à jour ;
   - `assetlinks.json` : la preuve que l'appli et le site vous appartiennent.

## 3. Relier l'appli au site (sinon une barre d'adresse s'affiche en haut de l'appli)

1. Dans le dépôt, créez le dossier `.well-known` à la racine et copiez-y `assetlinks.json`
   (le modèle `stores/assetlinks.modele.json` montre la forme attendue).
2. `git push`, puis vérifiez que `https://VOTRE-SITE/.well-known/assetlinks.json` s'ouvre.
3. Plus tard, quand l'appli sera créée dans la Play Console (étape 4), Google re-signe l'appli avec sa propre clé :
   Play Console > *Tester et publier* > *Intégrité de l'appli* > *Signature de l'appli*, copiez l'**empreinte SHA-256**
   et ajoutez-la dans `assetlinks.json`, à côté de celle de PWABuilder (deux empreintes dans la liste). Puis `git push`.

## 4. Créer l'appli dans la Play Console

1. *Créer une appli* : nom `SmartGarden Guyane`, langue **Français (France)**, **Appli**, **Gratuite**, acceptez les déclarations.
2. Remplissez la fiche et le contenu de l'appli avec les textes et réponses de `stores/fiche-play-store.md`
   (description, graphismes, confidentialité, sécurité des données, suppression du compte, classification, public cible).

## 5. Test fermé : 12 testeurs pendant 14 jours

Règle de Google pour les comptes personnels créés après le 13 novembre 2023 : avant la publication,
**au moins 12 testeurs** doivent rester inscrits au test fermé **pendant 14 jours de suite**.

1. *Tester et publier* > *Tests* > *Test fermé* > *Créer un canal* (ou utiliser « Alpha »).
2. Envoyez le fichier `.aab`, donnez un nom de version (`1.0.0`), enregistrez.
3. *Testeurs* : créez une liste avec les adresses Gmail d'au moins 12 personnes (prévoyez-en 15 à 20 : si
   quelqu'un se désinscrit, son compteur repart à zéro). Des maraîchers, des proches, un groupement de producteurs…
4. Envoyez-leur le lien d'inscription au test. Chacun doit l'accepter, installer l'appli et s'en servir.
5. Notez leurs retours et les corrections faites : Google vous les demande ensuite.
6. Après 14 jours : *Tableau de bord* > **Demander l'accès à la production**, et répondez aux questions.

## 6. Publication

Quand Google a accordé l'accès à la production : *Production* > *Créer une version* > reprenez le même `.aab`
> *Envoyer pour examen*. L'examen prend en général quelques jours.

## Mises à jour

- **Code, données, textes, calculs** : un simple `git push` suffit. L'appli du Play Store affiche toujours le site en ligne.
  Pensez à changer `VERSION` dans `sw.js` à chaque mise en ligne.
- **Nom, icône, couleurs ou identifiant de l'appli** : refaire un paquet avec PWABuilder en reprenant **la même clé**
  (`signing.keystore`) et un *Version code* plus grand (`2`, `3`…), puis l'envoyer dans la Play Console.

## Et l'App Store d'Apple ?

C'est plus exigeant : compte Apple Developer à **99 $ par an**, un Mac (ou un service de compilation en ligne),
et Apple refuse en général les applis qui ne sont qu'un site web. En attendant, les utilisateurs d'iPhone peuvent
déjà installer SmartGarden depuis Safari : le bouton « Installer l'appli » leur explique comment.
