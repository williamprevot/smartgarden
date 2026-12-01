// Reçoit les événements de Stripe et tient à jour la table « abonnements ».
// À déployer SANS vérification du jeton de connexion (Stripe n'en envoie pas) : la signature Stripe fait foi.
//   supabase functions deploy stripe-webhook --no-verify-jwt
import Stripe from 'npm:stripe@17';
import { admin } from '../_shared/commun.ts';

const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY')!, { httpClient: Stripe.createFetchHttpClient() });
const crypto = Stripe.createSubtleCryptoProvider();
const db = admin();

/** Retrouve le compte : d'abord par l'étiquette posée au paiement, sinon par le client Stripe. */
async function proprietaire(sub: Stripe.Subscription): Promise<string | null> {
  const direct = sub.metadata?.user_id;
  if (direct) return direct;
  const client = typeof sub.customer === 'string' ? sub.customer : sub.customer.id;
  const { data } = await db.from('abonnements').select('user_id').eq('stripe_client', client).maybeSingle();
  return data?.user_id ?? null;
}

async function appliquer(sub: Stripe.Subscription, ts: number) {
  const uid = await proprietaire(sub);
  if (!uid) return; // compte supprimé entre-temps : rien à tenir à jour
  const { data: ex } = await db.from('abonnements').select('evenement_ts').eq('user_id', uid).maybeSingle();
  if (ex && ex.evenement_ts > ts) return; // événement plus ancien que celui déjà enregistré

  const item = sub.items?.data?.[0];
  // Selon la version de l'API Stripe, la fin de période est sur l'abonnement ou sur sa ligne.
  const fin = (sub as any).current_period_end ?? (item as any)?.current_period_end ?? null;
  await db.from('abonnements').upsert({
    user_id: uid,
    statut: sub.status,
    plan: item?.price?.recurring?.interval === 'year' ? 'an' : 'mois',
    periode_fin: fin ? new Date(fin * 1000).toISOString() : null,
    annule_en_fin_de_periode: !!sub.cancel_at_period_end,
    source: 'stripe',
    stripe_client: typeof sub.customer === 'string' ? sub.customer : sub.customer.id,
    stripe_abonnement: sub.id,
    evenement_ts: ts,
    maj: new Date().toISOString(),
  }, { onConflict: 'user_id' });
}

Deno.serve(async (req) => {
  const signature = req.headers.get('stripe-signature');
  if (!signature) return new Response('Signature absente', { status: 400 });
  let event: Stripe.Event;
  try {
    event = await stripe.webhooks.constructEventAsync(
      await req.text(), signature, Deno.env.get('STRIPE_WEBHOOK_SECRET')!, undefined, crypto);
  } catch (e) {
    console.error('signature refusée', e);
    return new Response('Signature invalide', { status: 400 });
  }
  try {
    switch (event.type) {
      case 'checkout.session.completed': {
        const s = event.data.object as Stripe.Checkout.Session;
        if (s.mode === 'subscription' && s.subscription) {
          const sub = await stripe.subscriptions.retrieve(typeof s.subscription === 'string' ? s.subscription : s.subscription.id);
          if (s.client_reference_id) sub.metadata = { ...sub.metadata, user_id: s.client_reference_id };
          await appliquer(sub, event.created);
        }
        break;
      }
      case 'customer.subscription.created':
      case 'customer.subscription.updated':
      case 'customer.subscription.deleted':
        await appliquer(event.data.object as Stripe.Subscription, event.created);
        break;
      default:
        break; // les autres événements ne nous concernent pas
    }
    return new Response('ok', { status: 200 });
  } catch (e) {
    console.error('webhook', event.type, e);
    return new Response('Erreur', { status: 500 }); // Stripe réessaiera
  }
});
