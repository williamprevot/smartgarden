// Ouvre le portail Stripe : changer de carte, voir les factures, résilier.
// Appel : POST avec le jeton de connexion. Réponse : { url } vers Stripe.
import Stripe from 'npm:stripe@17';
import { admin, cors, json, site, utilisateur } from '../_shared/commun.ts';

const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY')!, { httpClient: Stripe.createFetchHttpClient() });

Deno.serve(async (req) => {
  const c = cors(req);
  if (req.method === 'OPTIONS') return new Response('ok', { headers: c });
  try {
    const user = await utilisateur(req);
    if (!user) return json({ erreur: 'Connectez-vous pour continuer.' }, 401, c);
    const { data: ab } = await admin().from('abonnements').select('stripe_client').eq('user_id', user.id).maybeSingle();
    if (!ab?.stripe_client) return json({ erreur: "Aucun abonnement payant sur ce compte." }, 404, c);
    const s = await stripe.billingPortal.sessions.create({ customer: ab.stripe_client, return_url: `${site()}/` });
    return json({ url: s.url }, 200, c);
  } catch (e) {
    console.error('billing-portal', e);
    return json({ erreur: "Le portail n'a pas pu s'ouvrir. Réessayez dans un instant." }, 500, c);
  }
});
