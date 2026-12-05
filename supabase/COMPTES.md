# Les comptes : création, aide et suppression

Un compte sert à trois choses : retrouver ses réglages et sa ferme sur tous ses appareils, profiter du premier mois offert de « Je vends », et s'abonner. **« Je démarre » reste gratuit sans compte.** Créer un compte est toujours gratuit et ne demande pas de carte bancaire.

Les écrans de Supabase changent parfois de nom : si un intitulé ci-dessous a bougé, cherchez le mot en gras dans le menu de gauche.

## 1. Comment les agriculteurs créent un compte (dans l'appli)

« Se connecter » en haut de l'appli, puis au choix :
- **un lien reçu par e-mail** (le plus simple pour quelqu'un qui n'aime pas les mots de passe) : on tape son adresse, on ouvre le message, on touche le lien ;
- **e-mail et mot de passe** : l'appli envoie un message de confirmation ;
- **Google** (et Apple si vous l'activez, voir `AUTH.md`).

À la création, le compte reçoit tout seul **30 jours de la formule « Je vends »** (règle `donner_essai` de `pro.sql`). Rien à faire de votre côté.

### À régler une fois dans Supabase, avant d'ouvrir au public

1. **Authentication > Sign In / Providers > Email** : laissez « Confirm email » activé. Cela évite les comptes avec une fausse adresse.
2. **Authentication > SMTP Settings** : branchez un vrai service d'envoi (par exemple Resend ou Brevo, gratuits au début). Sans cela, Supabase limite l'envoi à quelques messages par heure, et vos premiers utilisateurs ne recevront pas leur lien.
3. **Authentication > URL Configuration** : l'adresse de votre site (voir `AUTH.md`).
4. **Authentication > Email Templates** : mettez les messages en français. Modèles prêts à coller :

**Confirmer l'inscription** (*Confirm signup*), objet : `Confirmez votre compte SmartGarden`
```html
<p>Bonjour,</p>
<p>Touchez le lien ci-dessous pour confirmer votre compte SmartGarden. Votre premier mois de « Je vends » est offert, sans carte bancaire.</p>
<p><a href="{{ .ConfirmationURL }}">Confirmer mon compte</a></p>
<p>Si vous n'avez pas demandé ce compte, ignorez ce message : rien ne sera créé.</p>
```

**Lien de connexion** (*Magic Link*), objet : `Votre lien de connexion SmartGarden`
```html
<p>Bonjour,</p>
<p>Touchez le lien ci-dessous pour ouvrir SmartGarden. Il ne marche qu'une fois.</p>
<p><a href="{{ .ConfirmationURL }}">Ouvrir SmartGarden</a></p>
<p>Si vous n'avez pas fait cette demande, ignorez ce message.</p>
```

**Mot de passe oublié** (*Reset Password*), objet : `Changer votre mot de passe SmartGarden`
```html
<p>Bonjour,</p>
<p>Touchez le lien ci-dessous pour choisir un nouveau mot de passe.</p>
<p><a href="{{ .ConfirmationURL }}">Choisir un nouveau mot de passe</a></p>
<p>Si vous n'avez pas fait cette demande, ignorez ce message : votre mot de passe ne change pas.</p>
```

**Invitation** (*Invite User*), objet : `Vous êtes invité sur SmartGarden`
```html
<p>Bonjour,</p>
<p>On vous a invité sur SmartGarden, l'appli qui aide à choisir quoi planter et où vendre.</p>
<p><a href="{{ .ConfirmationURL }}">Créer mon compte</a></p>
```

## 2. Créer ou aider un compte à la main

Utile pour un testeur, un partenaire, ou un agriculteur qui n'y arrive pas.

- **Authentication > Users > Add user** :
  - *Send invitation* : la personne reçoit un lien pour choisir elle-même son mot de passe (le plus propre) ;
  - *Create new user* : vous tapez l'adresse et un mot de passe provisoire, et vous cochez « Auto Confirm User ». Dites à la personne de le changer avec « Mot de passe oublié ? ».
- Le premier mois offert est donné aussi aux comptes créés ainsi.
- **Offrir une formule** (partenaire, testeur, geste commercial) : bloc 6 de `pro.sql`, avec l'identifiant du compte (visible dans *Authentication > Users*).
- **Mot de passe perdu** : la personne touche « Mot de passe oublié ? » dans l'appli. Vous pouvez aussi, dans la liste des utilisateurs, choisir *Send password recovery* sur sa ligne.
- **Adresse e-mail changée** : le plus simple est de créer un nouveau compte ; les données se retrouvent en saisissant à nouveau les parcelles. Si c'est vraiment nécessaire, *Authentication > Users*, ligne de la personne, modification de l'adresse.

Vérifier où en est quelqu'un (*SQL Editor*) :
```sql
select u.email, u.created_at, a.statut, a.offre, a.source, a.periode_fin
from auth.users u left join public.abonnements a on a.user_id = u.id
where u.email = 'adresse@exemple.fr';
```

## 3. Supprimer un compte

### Par la personne elle-même (c'est le cas normal)
« Mon compte » > « Supprimer mon compte » (ou le lien « Supprimer mon compte » en bas de l'appli et de la page Confidentialité). Deux touches : la deuxième confirme.
- Sans abonnement payant : le compte et ses données (réglages, parcelles, plantations, arbres, abonnement) sont effacés.
- Avec un abonnement payant en cours : l'appli prévient « Votre abonnement sera résilié en même temps, sans nouveau prélèvement ». La fonction `delete-account` résilie d'abord l'abonnement chez Stripe, puis efface le compte. Si Stripe ne répond pas, **rien n'est supprimé** et l'appli le dit : la personne peut réessayer.
- Ce qui est gardé dans le téléphone reste là, sauf si la personne touche aussi « Effacer les données de cet appareil ».
- Google Play et l'App Store exigent cette suppression dans l'appli et une adresse web pour la demander : les deux existent.

### Par vous (demande reçue par e-mail, compte de test, abus)
1. S'il y a un abonnement : dans Stripe, *Abonnements*, résiliez-le **immédiatement** (sinon Stripe continuerait à prélever).
2. Dans Supabase, *Authentication > Users*, menu de la ligne, **Delete user**. Les réglages, parcelles, plantations, arbres et l'abonnement partent avec (suppression en cascade).
3. Répondez à la personne. Le droit à l'effacement se traite sous un mois.

Ou en une seule requête (*SQL Editor*) : 
```sql
delete from auth.users where email = 'adresse@exemple.fr';
```

### Ce qui reste après une suppression
- Chez Stripe : le client et ses factures (la loi demande de garder les pièces comptables, 10 ans en France). C'est dit dans la page Confidentialité.
- Dans les résultats anonymes : les contributions déjà agrégées ne permettent pas de retrouver la personne ; ses lignes sont effacées avec le compte.

## 4. Quelques pièges fréquents

- « Je n'ai pas reçu le message » : spams, adresse mal tapée, ou limite d'envoi de Supabase (voir SMTP plus haut).
- « Le lien ne marche plus » : un lien de connexion ne sert qu'une fois et expire après un moment ; on en redemande un.
- « J'ai perdu mon premier mois » : le premier mois court depuis la création du compte, pas depuis le premier achat. Si besoin, prolongez-le à la main (`update public.abonnements set periode_fin = now() + interval '30 days' where user_id = '…';`).
- Deux comptes pour la même personne (un avec Google, un avec e-mail) : ce sont deux comptes distincts. Gardez celui qui a les données et supprimez l'autre.
