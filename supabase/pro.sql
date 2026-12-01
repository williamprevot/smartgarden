-- SmartGarden Pro : abonnements et droits d'accès
-- À coller dans Supabase > SQL Editor > New query, puis « Run », APRÈS schema.sql.
-- Cette partie peut être relancée sans risque (elle ne détruit rien).

-- 1. Un abonnement par compte. Seul le serveur (fonctions Stripe, clé service_role) écrit ici ;
--    l'appli ne peut que lire la ligne de son propre titulaire.
create table if not exists public.abonnements (
  user_id uuid primary key references auth.users on delete cascade,
  statut text not null default 'aucun',        -- aucun, trialing, active, past_due, canceled, unpaid, incomplete
  plan text,                                   -- mois ou an
  periode_fin timestamptz,                     -- fin de la période payée (ou de l'essai)
  annule_en_fin_de_periode boolean not null default false,
  source text not null default 'stripe',       -- stripe, essai, manuel, play
  stripe_client text,
  stripe_abonnement text,
  evenement_ts bigint not null default 0,      -- date du dernier événement Stripe pris en compte (évite les mises à jour dans le désordre)
  maj timestamptz not null default now()
);
alter table public.abonnements enable row level security;
drop policy if exists "abonnement lisible par son titulaire" on public.abonnements;
create policy "abonnement lisible par son titulaire" on public.abonnements
  for select to authenticated using (auth.uid() = user_id);
-- Aucune règle d'écriture : un utilisateur ne peut pas s'accorder lui-même le Pro.

-- 2. « Ce compte est-il Pro ? » Source de vérité côté serveur.
--    Trois jours de tolérance après la fin de période, le temps que le renouvellement arrive.
create or replace function public.est_pro()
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
revoke all on function public.est_pro() from public, anon;
grant execute on function public.est_pro() to authenticated;

-- 3. Essai gratuit à la création d'un compte : 14 jours de Pro, sans carte bancaire.
--    Pour changer la durée, modifiez « 14 days » ci-dessous. Pour supprimer l'essai, remplacez-le par « 0 days ».
create or replace function public.donner_essai()
returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.abonnements (user_id, statut, periode_fin, source)
  values (new.id, 'trialing', now() + interval '14 days', 'essai')
  on conflict (user_id) do nothing;
  return new;
end;
$$;
drop trigger if exists essai_a_la_creation on auth.users;
create trigger essai_a_la_creation after insert on auth.users
  for each row execute function public.donner_essai();

-- 4. La sauvegarde en ligne devient une fonction Pro.
--    Lire ses données reste toujours possible (même après la fin du Pro) : on ne retient jamais les données d'un agriculteur.
--    Écrire (ajouter, modifier) demande un abonnement valide. Supprimer reste toujours possible.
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
    execute format('create policy "ajout pro" on public.%I for insert to authenticated with check (auth.uid() = user_id and public.est_pro())', t);
    execute format('create policy "maj pro" on public.%I for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id and public.est_pro())', t);
    execute format('create policy "suppression perso" on public.%I for delete to authenticated using (auth.uid() = user_id)', t);
  end loop;
end $$;

-- 5. Facultatif : offrir 30 jours de Pro aux comptes qui existent déjà avant l'ouverture de la facturation.
--    Décommentez (retirez les deux tirets) puis « Run » UNE fois, avant d'activer la facturation dans js/config.js.
-- insert into public.abonnements (user_id, statut, periode_fin, source)
-- select id, 'trialing', now() + interval '30 days', 'essai' from auth.users
-- on conflict (user_id) do nothing;

-- 6. Pour offrir le Pro à quelqu'un (partenaire, testeur), à la main :
-- insert into public.abonnements (user_id, statut, plan, periode_fin, source)
-- values ('<identifiant du compte>', 'active', 'an', now() + interval '1 year', 'manuel')
-- on conflict (user_id) do update set statut = 'active', periode_fin = excluded.periode_fin, source = 'manuel';
