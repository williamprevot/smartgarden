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

/** La formule achetée d'après le tarif Stripe. Tarif inconnu : null (on n'accorde jamais une formule « par défaut »). */
function offreDe(sub: Stripe.Subscription): 'vendeur' | 'pro' | null {
  const id = sub.items?.data?.[0]?.price?.id;
  if (!id) return null;
  const vendeur = [Deno.env.get('STRIPE_PRICE_VENDEUR_MOIS'), Deno.env.get('STRIPE_PRICE_VENDEUR_AN')].filter(Boolean);
  const pro = [Deno.env.get('STRIPE_PRICE_MOIS'), Deno.env.get('STRIPE_PRICE_AN')].filter(Boolean);
  if (vendeur.includes(id)) return 'vendeur';
  if (pro.includes(id)) return 'pro';
  return null;
}

async function appliquer(brut: Stripe.Subscription, ts: number, uidConnu?: string) {
  const uid = uidConnu ?? await proprietaire(brut);
  if (!uid) return; // pas un abonnement SmartGarden (ou compte supprimé entre-temps) : rien à tenir à jour

  // On relit l'abonnement chez Stripe : son état actuel fait foi, même si les événements arrivent dans le désordre.
  let sub = brut;
  try { sub = await stripe.subscriptions.retrieve(brut.id); }
  catch (e) { if ((e as { code?: string }).code !== 'resource_missing') throw e; }

  const offre = offreDe(sub);
  if (!offre) throw new Error(`Tarif Stripe inconnu (${sub.items?.data?.[0]?.price?.id}) : vérifiez les quatre variables STRIPE_PRICE_*`);

  const { data: ex, error: errLecture } = await db.from('abonnements').select('evenement_ts').eq('user_id', uid).maybeSingle();
  if (errLecture) throw errLecture;
  if (ex && ex.evenement_ts > ts) return; // événement plus ancien que celui déjà enregistré

  const item = sub.items?.data?.[0];
  // Selon la version de l'API Stripe, la fin de période est sur l'abonnement ou sur sa ligne.
  const fin = (sub as any).current_period_end ?? (item as any)?.current_period_end ?? null;
  const { error } = await db.from('abonnements').upsert({
    user_id: uid,
    statut: sub.status,
    plan: item?.price?.recurring?.interval === 'year' ? 'an' : 'mois',
    offre,
    periode_fin: fin ? new Date(fin * 1000).toISOString() : null,
    annule_en_fin_de_periode: !!sub.cancel_at_period_end,
    source: 'stripe',
    stripe_client: typeof sub.customer === 'string' ? sub.customer : sub.customer.id,
    stripe_abonnement: sub.id,
    evenement_ts: ts,
    maj: new Date().toISOString(),
  }, { onConflict: 'user_id' });
  if (error) {
    if (error.code === '23503') return; // le compte vient d'être supprimé (clé étrangère) : normal, rien à enregistrer
    throw error;                         // toute autre erreur : on répond 500, Stripe réessaiera (jamais un client qui paie sans accès, en silence)
  }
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
          await appliquer(sub, event.created, s.client_reference_id ?? undefined);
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
