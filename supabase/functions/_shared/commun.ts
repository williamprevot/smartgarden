// Outils communs aux fonctions d'abonnement SmartGarden.
import { createClient } from 'npm:@supabase/supabase-js@2';

const URL = Deno.env.get('SUPABASE_URL')!;

/** Client avec les droits du serveur (clé service_role, jamais envoyée à l'appli). */
export const admin = () => createClient(URL, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);

/** Le compte qui appelle la fonction, d'après le jeton de connexion envoyé par l'appli. */
export async function utilisateur(req: Request) {
  const h = req.headers.get('Authorization');
  if (!h) return null;
  const c = createClient(URL, Deno.env.get('SUPABASE_ANON_KEY')!, { global: { headers: { Authorization: h } } });
  const { data, error } = await c.auth.getUser();
  return error ? null : data.user;
}

/** Adresse du site, sans « / » final (variable SITE_URL). */
export const site = () => (Deno.env.get('SITE_URL') || '').replace(/\/+$/, '');

/** En-têtes CORS : seul le site de l'appli (et localhost pour les essais) peut appeler les fonctions. */
export function cors(req: Request) {
  const origin = req.headers.get('origin') || '';
  const ok = origin === site() || /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin);
  return {
    'Access-Control-Allow-Origin': ok ? origin : site(),
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Vary': 'Origin',
  };
}

export const json = (o: unknown, status = 200, headers: Record<string, string> = {}) =>
  new Response(JSON.stringify(o), { status, headers: { ...headers, 'Content-Type': 'application/json' } });
