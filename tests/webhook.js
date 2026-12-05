// Le webhook Stripe (supabase/functions/stripe-webhook) essayé avec un FAUX Stripe et une FAUSSE base :
// c'est lui qui décide qui a payé, il ne doit jamais accorder une formule à tort ni oublier un client qui a payé.
// Il faut esbuild pour lire le TypeScript : npm i -g esbuild (sinon cette suite est ignorée avec un message).
//   node tests/webhook.js
'use strict';
const fs = require('fs'), os = require('os'), path = require('path'), cp = require('child_process'), url = require('url');
const RACINE = path.resolve(__dirname, '..');

function esbuild() {
  const cand = [process.env.ESBUILD, '/opt/npm-tools/node_modules/.bin/esbuild'].filter(Boolean);
  for (const c of cand) if (fs.existsSync(c)) return [c];
  for (const c of [['esbuild'], ['npx', '--no-install', 'esbuild']]) {
    const r = cp.spawnSync(c[0], [...c.slice(1), '--version'], {encoding: 'utf8'});
    if (r.status === 0) return c;
  }
  return null;
}

const STUBS = `
export const ctl = { subs: {}, upsertError: null, upserts: [], rows: {}, retrieveCalls: [] };
export default class Stripe {
  static createFetchHttpClient() { return {}; }
  static createSubtleCryptoProvider() { return {}; }
  constructor() {
    this.webhooks = { constructEventAsync: async (body, sig) => { if (sig !== 'ok') throw new Error('bad sig'); return JSON.parse(body); } };
    this.subscriptions = { retrieve: async (id) => { ctl.retrieveCalls.push(id); const s = ctl.subs[id]; if (!s) { const e = new Error('nf'); e.code = 'resource_missing'; throw e; } return JSON.parse(JSON.stringify(s)); } };
  }
}
export function createClient() {
  return { from: (t) => ({
    select: () => ({ eq: (k, v) => ({ maybeSingle: async () => ({ data: (ctl.rows[t] || {})[v] ?? null, error: null }) }) }),
    upsert: async (row) => { ctl.upserts.push({ t, row }); return { error: ctl.upsertError }; },
  }) };
}
`;

(async () => {
  const eb = esbuild();
  if (!eb) { console.log('  IGNORÉ  esbuild absent : npm i -g esbuild pour essayer le webhook Stripe'); return process.exit(0); }
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'sg-webhook-'));
  const stubs = path.join(tmp, 'stubs.mjs');
  fs.writeFileSync(stubs, STUBS);
  fs.cpSync(path.join(RACINE, 'supabase', 'functions'), path.join(tmp, 'functions'), {recursive: true});
  for (const f of ['_shared/commun.ts', 'stripe-webhook/index.ts']) {
    const p = path.join(tmp, 'functions', f);
    fs.writeFileSync(p, fs.readFileSync(p, 'utf8').replace(/from 'npm:[^']+'/g, `from '${stubs}'`));
  }
  const sortie = path.join(tmp, 'webhook.mjs');
  const c = cp.spawnSync(eb[0], [...eb.slice(1), path.join(tmp, 'functions/stripe-webhook/index.ts'), '--bundle', '--format=esm', '--platform=node', '--external:' + stubs, '--outfile=' + sortie, '--log-level=error'], {encoding: 'utf8'});
  if (c.status) { console.log('  ÉCHEC  le webhook ne se compile pas : ' + (c.stderr || '').slice(0, 300)); return process.exit(1); }

  const ENV = {SUPABASE_URL: 'https://x.supabase.co', SUPABASE_SERVICE_ROLE_KEY: 'k', STRIPE_SECRET_KEY: 'sk', STRIPE_WEBHOOK_SECRET: 'wh',
    STRIPE_PRICE_VENDEUR_MOIS: 'price_vm', STRIPE_PRICE_VENDEUR_AN: 'price_va', STRIPE_PRICE_MOIS: 'price_pm', STRIPE_PRICE_AN: 'price_pa'};
  let handler;
  globalThis.Deno = {env: {get: k => ENV[k]}, serve: h => { handler = h; }};
  const {ctl} = await import(url.pathToFileURL(stubs));
  const log = console.error; console.error = () => {};               // les erreurs attendues du webhook ne doivent pas polluer le compte rendu
  await import(url.pathToFileURL(sortie));

  let ok = 0, ko = 0;
  const t = (nom, cond) => { cond ? ok++ : ko++; console.log((cond ? '  OK     ' : '  ÉCHEC  ') + nom); };
  const sub = (o = {}) => ({id: 'sub_1', status: 'active', customer: 'cus_1', metadata: {user_id: 'U1'}, cancel_at_period_end: false,
    current_period_end: 1900000000, items: {data: [{price: {id: 'price_pm', recurring: {interval: 'month'}}}]}, ...o});
  const envoyer = (event, sig = 'ok') => handler(new Request('https://f/', {method: 'POST', headers: {'stripe-signature': sig}, body: JSON.stringify(event)}));
  const evt = (type, obj, created = 1000) => ({type, created, data: {object: obj}});
  const reset = () => { ctl.subs = {}; ctl.upsertError = null; ctl.upserts = []; ctl.rows = {}; ctl.retrieveCalls = []; };
  let r;

  reset(); ctl.subs.sub_1 = sub();
  r = await envoyer(evt('customer.subscription.created', sub()));
  t('abonnement Pro mensuel : 200, offre=pro, statut=active, plan=mois', r.status === 200 && ctl.upserts.length === 1 && ctl.upserts[0].row.offre === 'pro' && ctl.upserts[0].row.statut === 'active' && ctl.upserts[0].row.plan === 'mois');
  reset(); ctl.subs.sub_1 = sub({items: {data: [{price: {id: 'price_va', recurring: {interval: 'year'}}}]}});
  r = await envoyer(evt('customer.subscription.updated', sub()));
  t('tarif « Je vends » annuel : offre=vendeur, plan=an', r.status === 200 && ctl.upserts[0].row.offre === 'vendeur' && ctl.upserts[0].row.plan === 'an');
  reset(); ctl.subs.sub_1 = sub({items: {data: [{price: {id: 'price_INCONNU', recurring: {interval: 'month'}}}]}});
  r = await envoyer(evt('customer.subscription.created', sub()));
  t('tarif inconnu : 500 (Stripe réessaie) et RIEN d\'accordé', r.status === 500 && ctl.upserts.length === 0);
  reset(); ctl.subs.sub_1 = sub(); ctl.upsertError = {code: '23503', message: 'fk'};
  r = await envoyer(evt('customer.subscription.deleted', sub({status: 'canceled'})));
  t('compte supprimé entre-temps (clé étrangère) : 200, pas de boucle de réessais', r.status === 200);
  reset(); ctl.subs.sub_1 = sub(); ctl.upsertError = {code: '08006', message: 'panne base'};
  r = await envoyer(evt('customer.subscription.created', sub()));
  t('panne d\'écriture en base : 500, jamais un client qui paie sans accès en silence', r.status === 500);
  reset(); ctl.subs.sub_1 = sub({status: 'canceled'});
  r = await envoyer(evt('customer.subscription.updated', sub({status: 'active'}), 1000));
  t('événement en retard : l\'état relu chez Stripe (résilié) l\'emporte', r.status === 200 && ctl.upserts[0].row.statut === 'canceled' && ctl.retrieveCalls.includes('sub_1'));
  reset(); ctl.subs.sub_1 = sub({metadata: {}});
  r = await envoyer({type: 'checkout.session.completed', created: 1000, data: {object: {mode: 'subscription', subscription: 'sub_1', client_reference_id: 'U9'}}});
  t('paiement terminé : le compte vient de client_reference_id', r.status === 200 && ctl.upserts[0].row.user_id === 'U9');
  reset(); ctl.subs.sub_1 = sub({metadata: {}});
  r = await envoyer(evt('customer.subscription.created', sub({metadata: {}})));
  t('abonnement d\'un inconnu (autre produit Stripe) : ignoré, rien d\'écrit', r.status === 200 && ctl.upserts.length === 0);
  reset();
  r = await envoyer(evt('customer.subscription.created', sub()), 'faux');
  t('signature invalide : 400', r.status === 400);
  r = await handler(new Request('https://f/', {method: 'POST', body: '{}'}));
  t('signature absente : 400', r.status === 400);
  reset(); ctl.rows.abonnements = {U1: {evenement_ts: 5000}}; ctl.subs.sub_1 = sub();
  r = await envoyer(evt('customer.subscription.updated', sub(), 1000));
  t('événement plus vieux que le dernier enregistré : ignoré', r.status === 200 && ctl.upserts.length === 0);

  console.error = log;
  fs.rmSync(tmp, {recursive: true, force: true});
  console.log(ko ? `  ${ko} échec(s) sur ${ok + ko}` : `  ${ok} vérifications réussies`);
  process.exit(ko ? 1 : 0);
})().catch(e => { console.log('  ÉCHEC  ' + e.message); process.exit(1); });
