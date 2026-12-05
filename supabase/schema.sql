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

-- 5. Résultats anonymes (récoltes, prix, arbres) : voir ferme.sql, qui les calcule avec des garde-fous
--    (au moins 3 agriculteurs différents, médiane, valeurs absurdes écartées).

-- 6. Suppression du compte par l'agriculteur lui-même (exigée par Google Play et l'App Store)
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

-- 7. Garde-fous contre les abus : chacun écrit dans ses propres lignes, mais pas n'importe combien ni n'importe quoi.
--    Taille maximale d'une ligne et nombre maximal de lignes par compte (une ferme très grande reste loin de ces limites).
create or replace function public.cmg_taille_ok(j jsonb, max_octets int)
returns boolean language sql immutable set search_path = '' as $$
  select octet_length(j::text) <= max_octets;
$$;

create or replace function public.cmg_limite_lignes()
returns trigger language plpgsql set search_path = public as $$
declare n int;
begin
  -- une ligne qui existe déjà est une mise à jour : toujours permise
  execute format('select count(*) from public.%I where user_id = $1 and id = $2', tg_table_name) into n using new.user_id, new.id;
  if n > 0 then return new; end if;
  execute format('select count(*) from public.%I where user_id = $1', tg_table_name) into n using new.user_id;
  if n >= 5000 then raise exception 'Limite de 5000 lignes atteinte pour cette table' using errcode = 'check_violation'; end if;
  return new;
end;
$$;

do $$
declare r record;
begin
  for r in select * from (values ('profils', 'reglages', 200000), ('parcelles', 'data', 50000), ('plantations', 'data', 50000)) as v(t, c, m) loop
    if not exists (select 1 from pg_constraint where conname = 'taille_' || r.t) then
      -- « not valid » : les lignes déjà présentes ne sont pas revérifiées, les nouvelles le sont
      execute format('alter table public.%I add constraint %I check (public.cmg_taille_ok(%I, %s)) not valid', r.t, 'taille_' || r.t, r.c, r.m);
    end if;
  end loop;
end $$;

do $$
declare t text;
begin
  foreach t in array array['parcelles', 'plantations'] loop
    execute format('drop trigger if exists limite_lignes on public.%I', t);
    execute format('create trigger limite_lignes before insert on public.%I for each row execute function public.cmg_limite_lignes()', t);
  end loop;
end $$;
