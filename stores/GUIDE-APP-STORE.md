# Publier SmartGarden sur l'App Store (iPhone)

C'est plus long et plus cher que le Play Store. Voici ce qu'il faut savoir avant de commencer.

## Ce qu'il vous faut

1. Un **compte Apple Developer** : 99 $ par an, sur <https://developer.apple.com/programs>. Vous pouvez vous inscrire comme particulier avec votre identifiant Apple, ou comme entreprise, avec un numéro D-U-N-S.
2. Un **Mac avec Xcode** pour fabriquer l'appli et l'envoyer à Apple. Sans Mac, il existe des services de compilation en ligne qui louent un Mac (Codemagic par exemple), ou vous pouvez faire appel à un développeur iPhone.
3. La **connexion Google et Apple** déjà réglée : voir `GUIDE-CONNEXION.md`.
4. Les **captures d'écran**, déjà prêtes dans `stores/app-store/` :
   1. `iphone-6-9-1.png` à `iphone-6-9-4.png`, en 1 320 × 2 868 ;
   2. `iphone-6-3-1.png` à `iphone-6-3-4.png`, en 1 206 × 2 622.
   Apple a changé récemment la taille de capture obligatoire. Envoyez les deux séries : App Store Connect prend celle qu'il demande.
5. L'**icône** en 1 024 × 1 024, sans transparence : `stores/app-store/icone-1024.png`.
6. Les **textes de la fiche**, dans `stores/fiche-app-store.md`.

## Les règles d'Apple à connaître

1. **Pas un simple site dans une fenêtre** (règle 4.2). Apple refuse les applis qui ne font qu'afficher un site. SmartGarden a de vrais calculs, un carnet et marche sans réseau, et c'est un bon argument. Un refus reste possible. Pour mettre toutes les chances de votre côté, ajoutez une fonction propre au téléphone, par exemple une notification « c'est le moment de récolter » : il faut un petit développement sur iPhone.
2. **Se connecter avec Apple** (règle 4.8) : une appli qui propose Google doit aussi proposer Apple. C'est prévu.
3. **Google dans l'appli iPhone** : Google refuse qu'on se connecte depuis une fenêtre intégrée à une appli. Dans l'appli iPhone, la connexion Google doit s'ouvrir dans la fenêtre sécurisée de Safari (ASWebAuthenticationSession). Demandez-le à la personne qui fabrique l'appli iPhone. Les connexions Apple et e-mail marchent sans ça.
4. **Supprimer son compte dans l'appli** : exigé par Apple, c'est déjà fait (« Mon compte », puis « Supprimer mon compte »).

## Les étapes

### 1. Fabriquer l'appli iPhone

1. Mettez d'abord le site en ligne avec la dernière version.
2. Sur <https://www.pwabuilder.com>, entrez l'adresse du site, puis « Package for stores » et **iOS**.
   1. Bundle ID : `fr.smartgarden.guyane` (le même que l'App ID créé pour la connexion Apple).
   2. Nom : SmartGarden Guyane.
3. PWABuilder vous donne un projet Xcode. Sur le Mac, ouvrez-le avec Xcode :
   1. dans « Signing & Capabilities », choisissez votre équipe (Team) et ajoutez « Sign in with Apple » ;
   2. vérifiez l'icône 1 024 × 1 024 ;
   3. faites « Product », puis « Archive », puis « Distribute App » et « App Store Connect ».

### 2. Créer la fiche dans App Store Connect

1. Sur <https://appstoreconnect.apple.com>, ouvrez « Mes apps », puis « + » et « Nouvelle app ».
   1. Plateforme iOS, nom SmartGarden Guyane, langue principale Français.
   2. Bundle ID `fr.smartgarden.guyane`, SKU `smartgarden-guyane`.
2. Copiez les textes de `fiche-app-store.md` : sous-titre, texte promotionnel, description, mots-clés, adresses.
3. Ajoutez les captures et choisissez la catégorie Productivité.
4. **Confidentialité de l'app** : répondez avec le tableau de `fiche-app-store.md`.
5. **Informations pour l'examen** : écrivez que toutes les fonctions marchent sans compte. Apple n'aura pas besoin d'identifiants de test.

### 3. Tester puis envoyer

1. Dans TestFlight, installez l'appli sur votre iPhone et vérifiez la connexion Apple, la connexion par e-mail et la suppression du compte.
2. Envoyez la version pour examen. Apple répond en général en un à trois jours. En cas de refus, Apple explique pourquoi, et vous pouvez corriger et renvoyer.

## Mises à jour

Comme pour Android, les changements du site (calculs, prix, textes) arrivent tout seuls dans l'appli iPhone, sans repasser par Apple. Il ne faut refaire l'appli que pour changer le nom, l'icône ou une fonction propre à l'iPhone.
