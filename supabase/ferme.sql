-- SmartGarden : « Ma ferme » (arbres, plan) et résultats anonymes
-- À coller dans Supabase > SQL Editor > New query, puis « Run », APRÈS schema.sql et pro.sql.
-- Peut être relancé sans risque : il ne détruit rien.

-- 1. Les arbres de chaque agriculteur (position, espèce, année de plantation, mesures, récoltes).
--    Même forme que « parcelles » et « plantations » : le détail est dans « data ».
create table if not exists public.arbres (
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  id text not null,
  data jsonb not null,
  maj timestamptz not null default now(),
  primary key (user_id, id)
);
alter table public.arbres enable row level security;

-- Lire et supprimer ses arbres reste toujours possible. Ajouter ou modifier demande la formule Pro (« J’organise ») :
-- les arbres sont une fonction Pro, la base le fait respecter même si quelqu'un contourne l'appli.
-- Si vous n'avez pas lancé pro.sql, la sauvegarde reste ouverte à tout compte connecté.
drop policy if exists "arbres perso" on public.arbres;
drop policy if exists "lecture perso" on public.arbres;
drop policy if exists "ajout pro" on public.arbres;
drop policy if exists "maj pro" on public.arbres;
drop policy if exists "suppression perso" on public.arbres;
do $$
begin
  if exists (select 1 from pg_proc where proname = 'est_pro' and pronamespace = 'public'::regnamespace) then
    create policy "lecture perso" on public.arbres for select to authenticated using (auth.uid() = user_id);
    create policy "ajout pro" on public.arbres for insert to authenticated with check (auth.uid() = user_id and public.est_pro());
    create policy "maj pro" on public.arbres for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id and public.est_pro());
    create policy "suppression perso" on public.arbres for delete to authenticated using (auth.uid() = user_id);
  else
    create policy "arbres perso" on public.arbres for all to authenticated
      using (auth.uid() = user_id) with check (auth.uid() = user_id);
  end if;
end $$;

-- Garde-fous contre les abus (fonctions créées dans schema.sql) : taille d'une ligne et nombre de lignes par compte.
do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'taille_arbres') then
    alter table public.arbres add constraint taille_arbres check (public.cmg_taille_ok(data, 50000)) not valid;
  end if;
end $$;
drop trigger if exists limite_lignes on public.arbres;
create trigger limite_lignes before insert on public.arbres for each row execute function public.cmg_limite_lignes();

-- 2. Lecture sûre d'un nombre : une valeur mal formée donne « null » au lieu de casser le calcul.
--    (Chacun peut écrire n'importe quoi dans ses propres lignes : il ne faut pas que cela bloque les résultats de tous.)
create or replace function public.cmg_num(t text)
returns numeric language sql immutable set search_path = '' as $$
  select case when t ~ '^-?[0-9]{1,12}(\.[0-9]{1,6})?$' then t::numeric end;
$$;

-- 3. Qui accepte de contribuer ? Toute ligne dont le titulaire a décoché « Contribuer aux résultats anonymes »
--    est ignorée. Sans réglage enregistré, la contribution est comprise comme acceptée (comme le dit la page Confidentialité).
create or replace view public.cmg_contributeurs with (security_invoker = false) as
  select u.id as user_id
  from auth.users u
  left join public.profils p on p.user_id = u.id
  where coalesce(p.reglages->>'partage', 'true') <> 'false';
revoke all on public.cmg_contributeurs from public, anon, authenticated;

-- 4. Récoltes réelles / prévues, par légume : au moins 3 agriculteurs différents, refus de partage respecté.
--    On prend la MÉDIANE (pas la moyenne) et on écarte les rapports absurdes : une personne qui écrirait n'importe quoi
--    dans ses propres lignes ne peut pas faire bouger le résultat à elle seule.
create or replace function public.resultats_anonymes()
returns table (culture text, recoltes bigint, ratio_reel_prevu numeric)
language sql security definer set search_path = public as $$
  with r as (
    select x.user_id, x.data->>'culture' as culture,
           public.cmg_num(x.data->>'recolteKg') / nullif(public.cmg_num(x.data->>'surface'), 0) / nullif(public.cmg_num(x.data->>'predRdt'), 0) as ratio
    from public.plantations x
    join public.cmg_contributeurs c on c.user_id = x.user_id
    where public.cmg_num(x.data->>'recolteKg') > 0 and public.cmg_num(x.data->>'predRdt') > 0 and public.cmg_num(x.data->>'surface') > 0
  )
  select culture, count(*), round((percentile_cont(0.5) within group (order by ratio::double precision))::numeric, 3)
  from r
  where ratio between 0.02 and 20
  group by culture
  having count(distinct user_id) >= 3;
$$;
revoke all on function public.resultats_anonymes() from public;
grant execute on function public.resultats_anonymes() to anon, authenticated;

-- 5. Prix : ce que les agriculteurs ont réellement obtenu, comparé au prix que l'appli annonçait à la même date.
--    Un rapport de 0,90 veut dire : vendu 10 % moins cher que ce que l'appli annonçait.
--    Pondéré par les quantités vendues (plafonnées). Au moins 3 agriculteurs différents par ligne.
create or replace function public.resultats_prix()
returns table (territoire text, culture text, agriculteurs bigint, ventes bigint, ratio_reel_prevu numeric)
language sql security definer set search_path = public as $$
  with v as (
    select x.user_id,
           coalesce(x.data->>'terr', 'guyane') as terr,
           x.data->>'culture' as culture,
           public.cmg_num(e->>'kg') as kg,
           public.cmg_num(e->>'prix') as prix,
           public.cmg_num(e->>'predPrix') as prev
    from public.plantations x
    join public.cmg_contributeurs c on c.user_id = x.user_id
    cross join lateral jsonb_array_elements(case when jsonb_typeof(x.data->'ventes') = 'array' then x.data->'ventes' else '[]'::jsonb end) e
  )
  select terr, culture, count(distinct user_id), count(*),
         round(sum(kg * prix) / nullif(sum(kg * prev), 0), 3)
  from v
  where kg > 0 and kg <= 20000 and prix > 0 and prev > 0 and prix / prev between 0.2 and 5   -- ventes absurdes écartées
  group by terr, culture
  having count(distinct user_id) >= 3;
$$;
revoke all on function public.resultats_prix() from public;
grant execute on function public.resultats_prix() to anon, authenticated;

-- 6. Arbres : récolte médiane par arbre selon l'âge (tranches de 3 ans), par espèce et par territoire.
--    Aucune position, aucun nom, aucun identifiant. Au moins 3 agriculteurs différents par ligne.
create or replace function public.resultats_arbres()
returns table (territoire text, espece text, age_de int, age_a int, agriculteurs bigint, mesures bigint, kg_par_arbre numeric)
language sql security definer set search_path = public as $$
  with r as (
    select x.user_id,
           coalesce(x.data->>'terr', 'guyane') as terr,
           x.data->>'espece' as espece,
           public.cmg_num(p->>'annee') - public.cmg_num(x.data->>'plante') as age,
           public.cmg_num(p->>'kg') as kg
    from public.arbres x
    join public.cmg_contributeurs c on c.user_id = x.user_id
    cross join lateral jsonb_array_elements(case when jsonb_typeof(x.data->'prod') = 'array' then x.data->'prod' else '[]'::jsonb end) p
    where x.data->>'espece' is not null and x.data->>'espece' <> 'autre'
  )
  select terr, espece,
         (floor(age / 3) * 3)::int, (floor(age / 3) * 3 + 2)::int,
         count(distinct user_id), count(*), round((percentile_cont(0.5) within group (order by kg::double precision))::numeric, 1)
  from r
  where age between 0 and 120 and kg >= 0 and kg < 5000
  group by terr, espece, floor(age / 3)
  having count(distinct user_id) >= 3;
$$;
revoke all on function public.resultats_arbres() from public;
grant execute on function public.resultats_arbres() to anon, authenticated;

-- 7. Arbres : taille médiane selon l'âge (hauteur, tronc, ramure), mêmes garanties que ci-dessus.
create or replace function public.mesures_arbres()
returns table (territoire text, espece text, age_de int, age_a int, agriculteurs bigint, arbres bigint,
               hauteur_m numeric, tronc_cm numeric, ramure_m numeric)
language sql security definer set search_path = public as $$
  with r as (
    select x.user_id,
           coalesce(x.data->>'terr', 'guyane') as terr,
           x.data->>'espece' as espece,
           extract(year from now())::numeric - public.cmg_num(x.data->>'plante') as age,
           public.cmg_num(x.data->>'hauteur') as h,
           public.cmg_num(x.data->>'tronc') as t,
           public.cmg_num(x.data->>'ramure') as ra
    from public.arbres x
    join public.cmg_contributeurs c on c.user_id = x.user_id
    where x.data->>'espece' is not null and x.data->>'espece' <> 'autre'
  )
  select terr, espece,
         (floor(age / 3) * 3)::int, (floor(age / 3) * 3 + 2)::int,
         count(distinct user_id), count(*),
         round((percentile_cont(0.5) within group (order by h::double precision) filter (where h > 0 and h < 80))::numeric, 1),
         round((percentile_cont(0.5) within group (order by t::double precision) filter (where t > 0 and t < 500))::numeric, 0),
         round((percentile_cont(0.5) within group (order by ra::double precision) filter (where ra > 0 and ra < 60))::numeric, 1)
  from r
  where age between 0 and 120
  group by terr, espece, floor(age / 3)
  having count(distinct user_id) >= 3;
$$;
revoke all on function public.mesures_arbres() from public;
grant execute on function public.mesures_arbres() to anon, authenticated;
