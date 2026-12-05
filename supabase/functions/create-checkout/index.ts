// Ouvre la page de paiement Stripe pour le compte connecté.
// Appel : POST { offre: "vendeur" | "pro", plan: "mois" | "an" } avec le jeton de connexion. Réponse : { url } vers Stripe.
// Moyens de paiement : on n'impose rien ici. Stripe affiche ceux que vous avez activés dans le tableau de bord
// (Paramètres > Moyens de paiement) : carte bancaire, Apple Pay et Google Pay (affichés d'eux-mêmes selon l'appareil), PayPal.
import Stripe from 'npm:stripe@17';
import { admin, cors, json, site, utilisateur } from '../_shared/commun.ts';

const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY')!, { httpClient: Stripe.createFetchHttpClient() });

Deno.serve(async (req) => {
  const c = cors(req);
  if (req.method === 'OPTIONS') return new Response('ok', { headers: c });
  try {
    const user = await utilisateur(req);
    if (!user) return json({ erreur: 'Connectez-vous pour continuer.' }, 401, c);
    // Adresse confirmée exigée : sinon quelqu'un pourrait ouvrir un compte avec l'adresse d'un autre et lui faire envoyer des reçus Stripe.
    if (!user.email_confirmed_at) return json({ erreur: "Confirmez d'abord votre adresse e-mail (lien reçu à la création du compte)." }, 403, c);
    const { plan, offre: o } = await req.json().catch(() => ({}));
    const offre = o === 'vendeur' ? 'vendeur' : 'pro';
    // Quatre tarifs créés dans Stripe : « Je vends » et Pro, chacun au mois et à l'année (noms des variables : voir PRO.md).
    const price = {
      'vendeur:mois': Deno.env.get('STRIPE_PRICE_VENDEUR_MOIS'), 'vendeur:an': Deno.env.get('STRIPE_PRICE_VENDEUR_AN'),
      'pro:mois': Deno.env.get('STRIPE_PRICE_MOIS'), 'pro:an': Deno.env.get('STRIPE_PRICE_AN'),
    }[`${offre}:${plan === 'an' ? 'an' : 'mois'}`];
    if (!price) return json({ erreur: 'Offre indisponible pour le moment.' }, 500, c);

    const db = admin();
    const { data: ab } = await db.from('abonnements').select('statut, source, stripe_client').eq('user_id', user.id).maybeSingle();
    if (ab && ab.source === 'stripe' && ['active', 'past_due'].includes(ab.statut)) {
      return json({ erreur: 'Vous avez déjà un abonnement. Pour changer de formule, utilisez « Gérer mon abonnement ».' }, 409, c);
    }

    let customer = ab?.stripe_client as string | undefined;
    if (!customer) {
      // Clé d'idempotence : deux clics rapprochés ne créent pas deux clients Stripe pour le même compte.
      const cu = await stripe.customers.create({ email: user.email!, metadata: { user_id: user.id } }, { idempotencyKey: `cmg-client-${user.id}` });
      customer = cu.id;
      if (ab) await db.from('abonnements').update({ stripe_client: customer }).eq('user_id', user.id);
      else await db.from('abonnements').insert({ user_id: user.id, stripe_client: customer });
    }

    const session = await stripe.checkout.sessions.create({
      mode: 'subscription',
      customer,
      client_reference_id: user.id,
      line_items: [{ price, quantity: 1 }],
      subscription_data: { metadata: { user_id: user.id, offre } },
      success_url: `${site()}/?pro=ok`,
      cancel_url: `${site()}/?pro=annule`,
      locale: 'fr',
      allow_promotion_codes: true,
      billing_address_collection: 'required',
      customer_update: { address: 'auto', name: 'auto' },
      // Les conditions de vente doivent être renseignées dans Stripe (Paramètres > Informations publiques).
      consent_collection: { terms_of_service: 'required' },
      custom_text: {
        terms_of_service_acceptance: {
          message: "J'accepte les conditions générales de vente. Je demande l'accès immédiat à ma formule SmartGarden : si je me rétracte dans les 14 jours, je paie la part du service déjà utilisée.",
        },
      },
      // TVA automatique : à activer seulement après avoir configuré Stripe Tax (variable STRIPE_TAX=1).
      automatic_tax: { enabled: Deno.env.get('STRIPE_TAX') === '1' },
    });
    return json({ url: session.url }, 200, c);
  } catch (e) {
    console.error('create-checkout', e);
    return json({ erreur: "Le paiement n'a pas pu démarrer. Réessayez dans un instant." }, 500, c);
  }
});
