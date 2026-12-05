// Supprime le compte de la personne connectée, abonnement compris.
// Appel : POST (sans corps) avec le jeton de connexion. Réponse : { ok: true }.
//   - Si un abonnement Stripe est en cours, il est résilié tout de suite (sans nouveau prélèvement), puis le compte est effacé.
//   - Réglages, parcelles, plantations, arbres et abonnement partent avec le compte (on delete cascade dans la base).
//   - Le client et les factures restent chez Stripe : la loi demande de garder les pièces comptables (10 ans en France).
// Déploiement : supabase functions deploy delete-account
import Stripe from 'npm:stripe@17';
import { admin, cors, json, utilisateur } from '../_shared/commun.ts';

const cle = Deno.env.get('STRIPE_SECRET_KEY');
const stripe = cle ? new Stripe(cle, { httpClient: Stripe.createFetchHttpClient() }) : null;

Deno.serve(async (req) => {
  const c = cors(req);
  if (req.method === 'OPTIONS') return new Response('ok', { headers: c });
  try {
    const user = await utilisateur(req);
    if (!user) return json({ erreur: 'Connectez-vous pour continuer.' }, 401, c);
    const db = admin();

    // 1. Résilier l'abonnement payant, s'il y en a un. Si Stripe refuse, on s'arrête : on ne supprime pas un compte qui continuerait d'être facturé.
    const { data: ab } = await db.from('abonnements').select('stripe_abonnement, statut, source').eq('user_id', user.id).maybeSingle();
    if (ab?.stripe_abonnement && ab.source === 'stripe' && ['active', 'past_due', 'trialing', 'unpaid', 'incomplete'].includes(ab.statut)) {
      if (!stripe) return json({ erreur: "La résiliation n'est pas disponible pour le moment. Réessayez plus tard." }, 500, c);
      try {
        await stripe.subscriptions.cancel(ab.stripe_abonnement, { invoice_now: false, prorate: false });
      } catch (e) {
        // Déjà résilié côté Stripe : rien à faire. Toute autre erreur arrête la suppression.
        if ((e as { code?: string }).code !== 'resource_missing') throw e;
      }
    }

    // 2. Effacer le compte (et, par cascade, tout ce qu'il contient).
    const { error } = await db.auth.admin.deleteUser(user.id);
    if (error) throw error;
    return json({ ok: true }, 200, c);
  } catch (e) {
    console.error('delete-account', e);
    return json({ erreur: "La suppression n'a pas pu aboutir. Votre compte n'a pas été supprimé : réessayez dans un instant." }, 500, c);
  }
});
