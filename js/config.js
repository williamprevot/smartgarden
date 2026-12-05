/* Configuration de l'appli.
   Remplacez les deux valeurs ci-dessous par celles de votre projet Supabase
   (Supabase > Project Settings > API). La clé « anon » est publique par nature :
   elle ne donne accès qu'à ce que les règles de sécurité (RLS) autorisent.
   Ne mettez JAMAIS ici la clé « service_role ».
   Tant que ces valeurs ne sont pas remplies, l'appli fonctionne sans comptes
   (les réglages et la ferme restent sur l'appareil). */
window.CMG_CONFIG = {
  supabaseUrl: 'VOTRE_URL_SUPABASE',
  supabaseAnonKey: 'VOTRE_CLE_ANON_SUPABASE',

  /* Façons de se connecter (guide pas à pas dans supabase/AUTH.md).
     L'e-mail avec mot de passe et le lien de connexion par e-mail marchent dès que Supabase est branché.
     Passez « google » ou « apple » à true seulement après avoir créé leurs clés et les avoir collées dans Supabase :
     un bouton qui ne marche pas est pire que pas de bouton. */
  auth: {
    google: false,
    apple: false
  },

  /* Trois niveaux (voir supabase/PRO.md) :
       « Je démarre » : gratuit sans limite.
       « Je vends »   : le premier mois est offert à la création du compte, puis abonnement intermédiaire.
       « J’organise »   : abonnement Pro (comprend tout « Je vends »).
     Tant que « actif » est à false, TOUT reste ouvert, comme avant. Passez-le à true seulement quand
     Supabase et Stripe sont prêts (guide pas à pas dans supabase/PRO.md). */
  pro: {
    actif: false,
    prix: {                               // à afficher : le vrai prix est celui que vous créez dans Stripe, mettez les mêmes (valeurs proposées, à ajuster)
      vendeur: {mois: '2,99 €', an: '29 €'},
      pro: {mois: '5,99 €', an: '49 €'}
    },
    essaiJours: 30,                       // premier mois offert de « Je vends » ; doit correspondre à la durée donnée dans supabase/pro.sql (0 si pas d'essai)
    moyens: 'carte bancaire, Apple Pay, Google Pay ou PayPal',   // texte affiché ; les moyens réellement proposés se règlent dans Stripe
    graceJours: 14,                       // jours de formule gardés sans réseau (ferme sans couverture)
    gratuit: [],                          // fonctions payantes à laisser gratuites, par exemple ['ferme', 'verger']
                                          // « Je vends » : liste_complete, tri_concurrence, alertes, marches, sync
                                          // Pro : plan_annuel, verger, fiche_plantation, ferme
                                          // (calendrier_annee et detail_culture sont gratuites d'office : c'est « Je démarre »)
    payant: [],                           // fonctions gratuites d'office à remettre dans « Je vends », par exemple ['calendrier_annee']
    achatDansTWA: false                   // laisser false : dans l'appli du Play Store, Google impose son propre paiement
  }
};
