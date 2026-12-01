// Ouvre la page de paiement Stripe pour le compte connecté.
// Appel : POST { plan: "mois" | "an" } avec le jeton de connexion. Réponse : { url } vers Stripe.
import Stripe from 'npm:stripe@17';
import { admin, cors, json, site, utilisateur } from '../_shared/commun.ts';

const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY')!, { httpClient: Stripe.createFetchHttpClient() });

Deno.serve(async (req) => {
  const c = cors(req);
  if (req.method === 'OPTIONS') return new Response('ok', { headers: c });
  try {
    const user = await utilisateur(req);
    if (!user) return json({ erreur: 'Connectez-vous pour continuer.' }, 401, c);
    const { plan } = await req.json().catch(() => ({}));
    const price = plan === 'an' ? Deno.env.get('STRIPE_PRICE_AN') : Deno.env.get('STRIPE_PRICE_MOIS');
    if (!price) return json({ erreur: 'Offre indisponible pour le moment.' }, 500, c);

    const db = admin();
    const { data: ab } = await db.from('abonnements').select('statut, source, stripe_client').eq('user_id', user.id).maybeSingle();
    if (ab && ab.source === 'stripe' && ['active', 'past_due'].includes(ab.statut)) {
      return json({ erreur: 'Vous avez déjà un abonnement. Utilisez « Gérer mon abonnement ».' }, 409, c);
    }

    let customer = ab?.stripe_client as string | undefined;
    if (!customer) {
      const cu = await stripe.customers.create({ email: user.email!, metadata: { user_id: user.id } });
      customer = cu.id;
      if (ab) await db.from('abonnements').update({ stripe_client: customer }).eq('user_id', user.id);
      else await db.from('abonnements').insert({ user_id: user.id, stripe_client: customer });
    }

    const session = await stripe.checkout.sessions.create({
      mode: 'subscription',
      customer,
      client_reference_id: user.id,
      line_items: [{ price, quantity: 1 }],
      subscription_data: { metadata: { user_id: user.id } },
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
          message: "J'accepte les conditions générales de vente. Je demande l'accès immédiat à SmartGarden Pro : si je me rétracte dans les 14 jours, je paie la part du service déjà utilisée.",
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
