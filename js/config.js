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

  /* Version gratuite / SmartGarden Pro (voir supabase/PRO.md).
     Tant que « actif » est à false, TOUT reste ouvert, comme avant. Passez-le à true seulement quand
     Supabase et Stripe sont prêts (guide pas à pas dans supabase/PRO.md). */
  pro: {
    actif: false,
    prix: {mois: '5,99 €', an: '49 €'},   // à afficher : le vrai prix est celui que vous créez dans Stripe, mettez les mêmes
    essaiJours: 14,                       // doit correspondre à la durée donnée dans supabase/pro.sql (0 si pas d'essai)
    graceJours: 14,                       // jours de Pro gardés sans réseau (ferme sans couverture)
    gratuit: [],                          // fonctions à laisser gratuites, par exemple ['ferme', 'verger']
                                          // noms possibles : liste_complete, tri_concurrence, alertes, marches, plan_annuel,
                                          // calendrier_annee, detail_culture, verger, fiche_plantation, ferme, sync
    achatDansTWA: false                   // laisser false : dans l'appli du Play Store, Google impose son propre paiement
  }
};
