-- SmartGarden : abonnements et droits d'accès (deux formules payantes : « Je vends » et « Pro », voir PRO.md)
-- À coller dans Supabase > SQL Editor > New query, puis « Run », APRÈS schema.sql.
-- Cette partie peut être relancée sans risque (elle ne détruit rien).

-- 1. Un abonnement par compte. Seul le serveur (fonctions Stripe, clé service_role) écrit ici ;
--    l'appli ne peut que lire la ligne de son propre titulaire.
create table if not exists public.abonnements (
  user_id uuid primary key references auth.users on delete cascade,
  statut text not null default 'aucun',        -- aucun, trialing, active, past_due, canceled, unpaid, incomplete
  plan text,                                   -- mois ou an
  offre text not null default 'pro',           -- vendeur (« Je vends », intermédiaire) ou pro (« J’organise »)
  periode_fin timestamptz,                     -- fin de la période payée (ou de l'essai)
  annule_en_fin_de_periode boolean not null default false,
  source text not null default 'stripe',       -- stripe, essai, manuel, play
  stripe_client text,
  stripe_abonnement text,
  evenement_ts bigint not null default 0,      -- date du dernier événement Stripe pris en compte (évite les mises à jour dans le désordre)
  maj timestamptz not null default now()
);
alter table public.abonnements add column if not exists offre text not null default 'pro';  -- base déjà créée avec l'ancienne version : ajoute la colonne (les anciens abonnés restent Pro)
alter table public.abonnements enable row level security;
drop policy if exists "abonnement lisible par son titulaire" on public.abonnements;
create policy "abonnement lisible par son titulaire" on public.abonnements
  for select to authenticated using (auth.uid() = user_id);
-- Aucune règle d'écriture : un utilisateur ne peut pas s'accorder lui-même le Pro.

-- 2. « Ce compte a-t-il droit à telle formule ? » Source de vérité côté serveur.
--    Trois jours de tolérance après la fin de période, le temps que le renouvellement arrive.
--    est_vendeur() : « Je vends » ou Pro (la formule Pro comprend tout ce que comprend « Je vends »).
--    est_pro()     : Pro seulement.
create or replace function public.est_vendeur()
returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((
    select a.statut in ('active', 'trialing', 'past_due')
       and a.periode_fin is not null
       and a.periode_fin + interval '3 days' > now()
    from public.abonnements a
    where a.user_id = auth.uid()
  ), false);
$$;
revoke all on function public.est_vendeur() from public, anon;
grant execute on function public.est_vendeur() to authenticated;

create or replace function public.est_pro()
returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((
    select a.statut in ('active', 'trialing', 'past_due')
       and a.offre = 'pro'
       and a.periode_fin is not null
       and a.periode_fin + interval '3 days' > now()
    from public.abonnements a
    where a.user_id = auth.uid()
  ), false);
$$;
revoke all on function public.est_pro() from public, anon;
grant execute on function public.est_pro() to authenticated;

-- 3. Premier mois offert : 30 jours de la formule « Je vends », sans carte bancaire, UNE seule fois par personne.
--    - L'essai commence quand l'adresse e-mail est confirmée (un compte jetable sur une adresse inventée n'en reçoit pas).
--    - Supprimer son compte puis le recréer ne redonne pas d'essai : on garde seulement une empreinte irréversible de l'adresse
--      (jamais l'adresse elle-même), 2 ans, pour cela. Voir la page Confidentialité.
--    Pour changer la durée, modifiez « 30 days » ci-dessous (et « essaiJours » dans js/config.js). Pour supprimer l'essai, remplacez-le par « 0 days ».
--    « Je démarre » reste gratuit sans limite et sans compte : l'essai ne concerne que ce qui est payant ensuite.
create table if not exists public.essais_utilises (
  cle text primary key,                         -- empreinte SHA-256 de l'adresse simplifiée (majuscules, « +étiquette » et points de Gmail retirés)
  cree timestamptz not null default now()
);
alter table public.essais_utilises enable row level security;     -- aucune règle : personne côté appli n'y accède
revoke all on public.essais_utilises from anon, authenticated;

create or replace function public.cmg_cle_email(e text)
returns text language sql immutable set search_path = '' as $$
  with p as (select lower(split_part(e, '@', 2)) as d, split_part(lower(split_part(e, '@', 1)), '+', 1) as l)
  select encode(sha256(convert_to(
    case when d in ('gmail.com', 'googlemail.com') then replace(l, '.', '') else l end || '@' || case when d = 'googlemail.com' then 'gmail.com' else d end,
    'UTF8')), 'hex')
  from p;
$$;

create or replace function public.donner_essai()
returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.email_confirmed_at is null or new.email is null then return new; end if;   -- l'essai attend la confirmation de l'adresse
  delete from public.essais_utilises where cree < now() - interval '2 years';
  insert into public.essais_utilises (cle) values (public.cmg_cle_email(new.email)) on conflict (cle) do nothing;
  if not found then return new; end if;                                              -- essai déjà utilisé avec cette adresse
  insert into public.abonnements (user_id, statut, periode_fin, source, offre)
  values (new.id, 'trialing', now() + interval '30 days', 'essai', 'vendeur')
  on conflict (user_id) do nothing;
  return new;
end;
$$;
-- Fonction de déclencheur : seul le serveur la lance, personne ne doit pouvoir l'appeler depuis l'appli.
revoke all on function public.donner_essai() from public, anon, authenticated;
drop trigger if exists essai_a_la_creation on auth.users;
create trigger essai_a_la_creation after insert on auth.users
  for each row execute function public.donner_essai();
drop trigger if exists essai_a_la_confirmation on auth.users;
create trigger essai_a_la_confirmation after update of email_confirmed_at on auth.users
  for each row when (old.email_confirmed_at is null and new.email_confirmed_at is not null)
  execute function public.donner_essai();

-- Suppression du compte par la personne elle-même (remplace la version de schema.sql) :
-- refusée tant qu'un abonnement payant court, sinon la carte continuerait d'être débitée pour un compte qui n'existe plus.
-- Dans ce cas, l'appli passe par la fonction « delete-account », qui résilie d'abord l'abonnement chez Stripe.
create or replace function public.supprimer_mon_compte()
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null then
    raise exception 'Non connecté';
  end if;
  if exists (select 1 from public.abonnements a
             where a.user_id = auth.uid() and a.source = 'stripe' and a.stripe_abonnement is not null
               and a.statut in ('active', 'past_due', 'trialing', 'unpaid', 'incomplete')) then
    raise exception 'Un abonnement payant est en cours : utilisez la suppression depuis l''appli, qui le résilie d''abord.';
  end if;
  delete from auth.users where id = auth.uid();
end;
$$;
revoke all on function public.supprimer_mon_compte() from public, anon;
grant execute on function public.supprimer_mon_compte() to authenticated;

-- 4. La sauvegarde en ligne fait partie des deux formules payantes (« Je vends » et Pro).
--    Lire ses données reste toujours possible (même après la fin du Pro) : on ne retient jamais les données d'un agriculteur.
--    Écrire (ajouter, modifier) demande une formule valide (essai du premier mois compris). Supprimer reste toujours possible.
do $$
declare t text;
begin
  foreach t in array array['profils', 'parcelles', 'plantations'] loop
    execute format('drop policy if exists %I on public.%I', case t when 'profils' then 'profil perso' else t || ' perso' end, t);
    execute format('drop policy if exists "lecture perso" on public.%I', t);
    execute format('drop policy if exists "ajout pro" on public.%I', t);
    execute format('drop policy if exists "maj pro" on public.%I', t);
    execute format('drop policy if exists "suppression perso" on public.%I', t);
    execute format('create policy "lecture perso" on public.%I for select to authenticated using (auth.uid() = user_id)', t);
    execute format('create policy "ajout pro" on public.%I for insert to authenticated with check (auth.uid() = user_id and public.est_vendeur())', t);
    execute format('create policy "maj pro" on public.%I for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id and public.est_vendeur())', t);
    execute format('create policy "suppression perso" on public.%I for delete to authenticated using (auth.uid() = user_id)', t);
  end loop;
end $$;

-- 5. Facultatif : offrir 30 jours de « Je vends » aux comptes qui existent déjà avant l'ouverture de la facturation.
--    Décommentez (retirez les deux tirets) puis « Run » UNE fois, avant d'activer la facturation dans js/config.js.
-- insert into public.abonnements (user_id, statut, periode_fin, source, offre)
-- select id, 'trialing', now() + interval '30 days', 'essai', 'vendeur' from auth.users where email_confirmed_at is not null
-- on conflict (user_id) do nothing;

-- 6. Pour offrir une formule à quelqu'un (partenaire, testeur), à la main :
-- insert into public.abonnements (user_id, statut, plan, periode_fin, source, offre)
-- values ('<identifiant du compte>', 'active', 'an', now() + interval '1 year', 'manuel', 'pro')   -- ou 'vendeur'
-- on conflict (user_id) do update set statut = 'active', periode_fin = excluded.periode_fin, source = 'manuel', offre = excluded.offre;
