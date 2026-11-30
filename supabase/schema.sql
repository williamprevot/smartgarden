-- SmartGarden : base de données Supabase
-- À coller dans Supabase > SQL Editor > New query, puis « Run ».

-- 1. Réglages de chaque agriculteur (une ligne par compte)
create table if not exists public.profils (
  user_id uuid primary key references auth.users on delete cascade,
  reglages jsonb not null default '{}'::jsonb,
  maj timestamptz not null default now()
);

-- 2. Parcelles et plantations (le contenu détaillé est dans « data »)
create table if not exists public.parcelles (
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  id text not null,
  data jsonb not null,
  maj timestamptz not null default now(),
  primary key (user_id, id)
);
create table if not exists public.plantations (
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  id text not null,
  data jsonb not null,
  maj timestamptz not null default now(),
  primary key (user_id, id)
);

-- 3. Archives partagées : climat, carburant, El Niño, mercuriales (lecture publique)
create table if not exists public.archives (
  cle text primary key,
  contenu jsonb not null,
  maj timestamptz not null default now()
);

-- 4. Sécurité : chacun ne voit et ne modifie que ses propres lignes
alter table public.profils enable row level security;
alter table public.parcelles enable row level security;
alter table public.plantations enable row level security;
alter table public.archives enable row level security;

drop policy if exists "profil perso" on public.profils;
create policy "profil perso" on public.profils for all to authenticated
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "parcelles perso" on public.parcelles;
create policy "parcelles perso" on public.parcelles for all to authenticated
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "plantations perso" on public.plantations;
create policy "plantations perso" on public.plantations for all to authenticated
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "archives lisibles" on public.archives;
create policy "archives lisibles" on public.archives for select to anon, authenticated using (true);
-- Pas de règle d'écriture : seules la tâche planifiée (clé serveur) et l'éditeur SQL peuvent modifier les archives.

-- 5. Résultats anonymes : écart moyen entre récolte réelle et prévision, par culture,
--    seulement quand au moins 3 récoltes existent (aucune identité, aucune position).
create or replace function public.resultats_anonymes()
returns table (culture text, recoltes bigint, ratio_reel_prevu numeric)
language sql security definer set search_path = public as $$
  select data->>'culture',
         count(*),
         round(avg((data->>'recolteKg')::numeric / nullif((data->>'surface')::numeric, 0) / nullif((data->>'predRdt')::numeric, 0)), 3)
  from public.plantations
  where (data->>'recolteKg') is not null and (data->>'predRdt') is not null
  group by 1
  having count(*) >= 3;
$$;
revoke all on function public.resultats_anonymes() from public;
grant execute on function public.resultats_anonymes() to anon, authenticated;

-- 5. Suppression du compte par l'agriculteur lui-même (exigée par Google Play et l'App Store)
--    Efface le compte ; ses réglages, parcelles et plantations partent avec (on delete cascade).
--    Si votre base existe déjà, collez seulement cette partie dans SQL Editor puis « Run ».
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
  delete from auth.users where id = auth.uid();
end;
$$;
revoke all on function public.supprimer_mon_compte() from public, anon;
grant execute on function public.supprimer_mon_compte() to authenticated;

-- 6. Abonnés : qui s'est inscrit, avec quoi (Google, Apple ou e-mail), et qui accepte de recevoir les nouvelles.
--    Si votre base existe déjà, collez seulement cette partie dans SQL Editor puis « Run ».
alter table public.profils add column if not exists nouvelles boolean not null default false;
alter table public.profils add column if not exists nouvelles_maj timestamptz;
alter table public.profils add column if not exists cree timestamptz not null default now();
--    Liste réservée à l'administrateur (Table Editor ou SQL Editor de Supabase) : l'appli ne peut pas la lire.
create or replace view public.abonnes with (security_invoker = true) as
  select u.email,
         coalesce(u.raw_app_meta_data->>'provider', 'email') as inscrit_avec,
         u.raw_user_meta_data->>'full_name' as nom,
         u.created_at as inscrit_le,
         u.last_sign_in_at as derniere_visite,
         coalesce(p.nouvelles, false) as accepte_les_nouvelles,
         p.reglages->'lieu'->>'id' as commune,
         p.reglages->>'surface' as surface_m2,
         p.reglages->>'conduite' as facon_de_cultiver
  from auth.users u
  left join public.profils p on p.user_id = u.id;
revoke all on public.abonnes from public, anon, authenticated;

