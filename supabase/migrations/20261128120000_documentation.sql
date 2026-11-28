-- Documentation : les dossiers et les pages internes du back-office, et leur corbeille.
--   specs/documentation.md (DOC-1, DOC-4, DOC-13, DOC-20, DOC-21, DOC-32, DOC-38 à DOC-42,
--   DOC-45, DOC-47, § Détails techniques)
--
-- Migration ADDITIVE (CLAUDE.md, une seule base) : deux tables nouvelles, cinq fonctions, un
-- déclencheur. Rien d'existant n'est touché ; le code de `main` ne lit aucune de ces tables.
--
-- Tables en anglais, colonnes en français, comme le reste du schéma.
--
-- La corbeille n'est pas une table : un élément y est quand `supprime_le` est posé (DOC-40). Son
-- contenu garde sa propre colonne vide : il quitte l'arbre avec lui et revient avec lui (DOC-41),
-- sans figurer dans la corbeille ligne par ligne. Un élément mis à la corbeille avant son dossier
-- garde sa propre ligne (DOC-52).

-- ── Dossiers ──────────────────────────────────────────────────────────────────
create table public.doc_folders (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),

  -- DOC-8, DOC-20 : un nom vidé reprend le précédent ; la base refuse le vide. Les doublons sont
  -- permis (DOC-21).
  nom text not null default 'New folder' check (btrim(nom) <> ''),
  -- DOC-4 : nul = à la racine. Imbrication sans limite. `set null` : un dossier effacé ne
  -- supprime pas ce qui en avait été sorti par la corbeille avant lui ; à la restauration, il
  -- revient à la racine (DOC-45).
  parent_id uuid references public.doc_folders (id) on delete set null,
  -- DOC-40 : posé par « Delete », effacé par « Restore ».
  supprime_le timestamptz,

  constraint doc_folders_pas_son_propre_parent check (parent_id is distinct from id)
);

comment on table public.doc_folders is
  'Un dossier de Documentation, au back-office (specs/documentation.md).';

create index doc_folders_parent_idx on public.doc_folders (parent_id);

-- ── Pages ─────────────────────────────────────────────────────────────────────
create table public.doc_pages (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  -- DOC-13 : l'heure du dernier enregistrement. Posée par le back-office à chaque écriture.
  modifie_le timestamptz not null default now(),

  -- DOC-20 : une page sans titre s'enregistre quand même ; l'interface affiche « Untitled ».
  titre text not null default '',
  -- DOC-32, DOC-57 : la suite de blocs, au format JSON de l'éditeur (BlockNote), assainie par le
  -- back-office avant l'écriture (DOC-11). Une page neuve n'a aucun bloc ; l'éditeur y affiche
  -- un bloc de texte vide.
  blocs jsonb not null default '[]'::jsonb check (jsonb_typeof(blocs) = 'array'),
  -- DOC-4 : une page est dans un seul dossier, ou à la racine (nul). `set null` : voir
  -- `doc_folders.parent_id`.
  dossier_id uuid references public.doc_folders (id) on delete set null,
  supprime_le timestamptz
);

comment on table public.doc_pages is
  'Une page de Documentation : un titre et des blocs (specs/documentation.md).';

create index doc_pages_dossier_idx on public.doc_pages (dossier_id);

-- ── Un dossier ne se range pas en lui-même ────────────────────────────────────
-- DOC-39 : « Move to » ne propose ni le dossier ni ses sous-dossiers. Le back-office filtre la
-- liste ; ce déclencheur garantit l'arbre contre un appel direct à l'API, qu'aucune contrainte
-- de ligne ne peut voir (il faut remonter les ancêtres).
create function public.doc_folders_refuser_cycle()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.parent_id is not null and exists (
    with recursive ancetres as (
      select f.id, f.parent_id from public.doc_folders as f where f.id = new.parent_id
      union
      select f.id, f.parent_id from public.doc_folders as f join ancetres as a on f.id = a.parent_id
    )
    select 1 from ancetres where ancetres.id = new.id
  ) then
    raise exception 'un dossier ne peut pas être rangé dans lui-même ou un de ses sous-dossiers'
      using errcode = 'check_violation';
  end if;

  return new;
end;
$$;

create trigger doc_folders_sans_cycle
  before insert or update of parent_id on public.doc_folders
  for each row execute function public.doc_folders_refuser_cycle();

-- ── Dupliquer (DOC-38) ────────────────────────────────────────────────────────
-- Une écriture, une transaction : la copie entière ou rien. La copie reste au même endroit, son
-- nom suivi de « (copy) » ; ce qu'elle contient garde ses noms (DOC-50). Ce qui est à la
-- corbeille dans le dossier n'est pas dans l'arbre : il n'est pas copié.
--
-- `security invoker` : les politiques des tables s'appliquent, c'est le rôle `authenticated` qui
-- écrit.
create function public.dupliquer_doc_page(page_id uuid)
returns uuid
language sql
security invoker
set search_path = ''
as $$
  insert into public.doc_pages (titre, blocs, dossier_id)
  select coalesce(nullif(btrim(p.titre), ''), 'Untitled') || ' (copy)', p.blocs, p.dossier_id
  from public.doc_pages as p
  where p.id = dupliquer_doc_page.page_id and p.supprime_le is null
  returning id;
$$;

-- Copie d'une branche, dossier par dossier : le dossier, ses pages, puis ses sous-dossiers.
-- Fonction interne, appelée par `dupliquer_doc_folder` seulement.
create function public.copier_doc_folder(source_id uuid, parent_copie uuid, nom_copie text)
returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  copie_id uuid;
  enfant record;
begin
  insert into public.doc_folders (nom, parent_id)
  values (nom_copie, parent_copie)
  returning id into copie_id;

  insert into public.doc_pages (titre, blocs, dossier_id)
  select p.titre, p.blocs, copie_id
  from public.doc_pages as p
  where p.dossier_id = copier_doc_folder.source_id and p.supprime_le is null;

  for enfant in
    select f.id, f.nom from public.doc_folders as f
    where f.parent_id = copier_doc_folder.source_id and f.supprime_le is null
  loop
    perform public.copier_doc_folder(enfant.id, copie_id, enfant.nom);
  end loop;

  return copie_id;
end;
$$;

create function public.dupliquer_doc_folder(dossier_id uuid)
returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  original record;
begin
  select f.id, f.nom, f.parent_id into original
  from public.doc_folders as f
  where f.id = dupliquer_doc_folder.dossier_id and f.supprime_le is null;

  if not found then
    raise exception 'dossier introuvable : %', dupliquer_doc_folder.dossier_id using errcode = 'no_data_found';
  end if;

  return public.copier_doc_folder(original.id, original.parent_id, original.nom || ' (copy)');
end;
$$;

-- ── Effacer définitivement (DOC-42) ───────────────────────────────────────────
-- « Delete permanently » d'un dossier efface le dossier et tout ce qui est parti avec lui. Ce qui
-- avait sa propre ligne dans la corbeille reste, et reviendra à la racine (DOC-45, DOC-52) : la
-- clé étrangère `set null` le détache.
create function public.effacer_doc_folder(dossier_id uuid)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
begin
  with recursive branche as (
    select f.id from public.doc_folders as f where f.id = effacer_doc_folder.dossier_id
    union all
    select f.id from public.doc_folders as f
    join branche as b on f.parent_id = b.id
    where f.supprime_le is null
  )
  delete from public.doc_pages as p
  using branche as b
  where p.dossier_id = b.id and p.supprime_le is null;

  with recursive branche as (
    select f.id from public.doc_folders as f where f.id = effacer_doc_folder.dossier_id
    union all
    select f.id from public.doc_folders as f
    join branche as b on f.parent_id = b.id
    where f.supprime_le is null
  )
  delete from public.doc_folders as f using branche as b where f.id = b.id;
end;
$$;

-- ── Droits ────────────────────────────────────────────────────────────────────
alter table public.doc_folders enable row level security;
alter table public.doc_pages enable row level security;

-- DOC-1 : le back-office seulement. `authenticated` lit, crée, modifie et efface (DOC-42),
-- selon decisions/2026-11-10-authentification.md. Si un rôle `partner` apparaît, ces politiques
-- se restreindront aux admins (spec, § Détails techniques).
create policy doc_folders_lecture_admin on public.doc_folders
  for select to authenticated using (true);
create policy doc_folders_ajout_admin on public.doc_folders
  for insert to authenticated with check (true);
create policy doc_folders_modification_admin on public.doc_folders
  for update to authenticated using (true) with check (true);
create policy doc_folders_effacement_admin on public.doc_folders
  for delete to authenticated using (true);

create policy doc_pages_lecture_admin on public.doc_pages
  for select to authenticated using (true);
create policy doc_pages_ajout_admin on public.doc_pages
  for insert to authenticated with check (true);
create policy doc_pages_modification_admin on public.doc_pages
  for update to authenticated using (true) with check (true);
create policy doc_pages_effacement_admin on public.doc_pages
  for delete to authenticated using (true);

-- DOC-1, DOC-30 : rien pour `anon`, pas même un titre ; le lien d'un partenaire passe par `anon`.
revoke all on public.doc_folders from anon;
revoke all on public.doc_pages from anon;

-- `create function` donne l'exécution à `public` : on la retire, puis on la rend au back-office.
revoke all on function public.doc_folders_refuser_cycle() from public, anon, authenticated;
revoke all on function public.dupliquer_doc_page(uuid) from public, anon;
revoke all on function public.copier_doc_folder(uuid, uuid, text) from public, anon;
revoke all on function public.dupliquer_doc_folder(uuid) from public, anon;
revoke all on function public.effacer_doc_folder(uuid) from public, anon;
grant execute on function public.dupliquer_doc_page(uuid) to authenticated;
grant execute on function public.copier_doc_folder(uuid, uuid, text) to authenticated;
grant execute on function public.dupliquer_doc_folder(uuid) to authenticated;
grant execute on function public.effacer_doc_folder(uuid) to authenticated;
