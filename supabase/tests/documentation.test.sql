-- Droits et règles de `doc_folders` et `doc_pages`.
--   specs/documentation.md : DOC-1 et DOC-30 (rien pour anon), DOC-38 et DOC-50 (dupliquer),
--   DOC-39 (pas de cycle), DOC-42 et DOC-52 (effacer), DOC-20 (nom vide).
-- Lancé par `supabase test db` (CI, base jetable). Tout se passe dans une transaction annulée.
begin;
create extension if not exists pgtap with schema extensions;
set local search_path = public, extensions;

select plan(25);

-- ── Données fictives ──────────────────────────────────────────────────────────
-- Partners / Mango Bar / Strategy, plus une page à la racine.
insert into public.doc_folders (id, nom, parent_id) values
  ('00000000-0000-0000-0000-00000000d0f1', 'Partners', null),
  ('00000000-0000-0000-0000-00000000d0f2', 'Mango Bar', '00000000-0000-0000-0000-00000000d0f1');
insert into public.doc_pages (id, titre, blocs, dossier_id) values
  ('00000000-0000-0000-0000-00000000d0a1', 'Strategy',
   '[{"id":"b1","type":"paragraph","props":{},"content":[{"type":"text","text":"Plan","styles":{}}],"children":[]}]',
   '00000000-0000-0000-0000-00000000d0f2'),
  ('00000000-0000-0000-0000-00000000d0a2', 'Root note', '[]', null);

-- ── anon : le site public et le lien d'un partenaire ──────────────────────────
set local role anon;
select throws_ok($$ select titre from public.doc_pages $$, '42501', null,
  'DOC-1 : anon ne lit pas une page');
select throws_ok($$ select nom from public.doc_folders $$, '42501', null,
  'DOC-1 : anon ne lit pas un dossier');
select throws_ok($$ insert into public.doc_pages (titre) values ('Intrus') $$, '42501', null,
  'DOC-1 : anon ne crée pas de page');
select throws_ok($$ update public.doc_pages set titre = 'Intrus' $$, '42501', null,
  'DOC-1 : anon ne modifie pas une page');
select throws_ok($$ delete from public.doc_folders $$, '42501', null,
  'DOC-1 : anon n''efface pas un dossier');
select throws_ok($$ select public.dupliquer_doc_folder('00000000-0000-0000-0000-00000000d0f1') $$, '42501', null,
  'DOC-1 : anon ne duplique pas');
select throws_ok($$ select public.effacer_doc_folder('00000000-0000-0000-0000-00000000d0f1') $$, '42501', null,
  'DOC-1 : anon n''efface pas par la fonction');
reset role;

-- ── authenticated : le back-office ────────────────────────────────────────────
set local role authenticated;
select is((select count(*)::int from public.doc_pages
  where id in ('00000000-0000-0000-0000-00000000d0a1', '00000000-0000-0000-0000-00000000d0a2')), 2,
  'le back-office lit les pages');
select lives_ok($$ insert into public.doc_pages (titre) values ('') $$,
  'DOC-20 : une page sans titre s''enregistre');
select throws_ok($$ insert into public.doc_folders (nom) values ('  ') $$, '23514', null,
  'DOC-20 : un nom de dossier vide ne s''enregistre pas');
select throws_ok($$ insert into public.doc_pages (titre, blocs) values ('x', '{}') $$, '23514', null,
  'DOC-32 : les blocs sont une liste');

-- DOC-39 : ni dans lui-même, ni dans un de ses sous-dossiers.
select throws_ok($$ update public.doc_folders set parent_id = '00000000-0000-0000-0000-00000000d0f2'
  where id = '00000000-0000-0000-0000-00000000d0f1' $$, '23514', null,
  'DOC-39 : un dossier ne se range pas dans son sous-dossier');
select throws_ok($$ update public.doc_folders set parent_id = id
  where id = '00000000-0000-0000-0000-00000000d0f1' $$, '23514', null,
  'DOC-39 : un dossier ne se range pas dans lui-même');
select lives_ok($$ update public.doc_folders set parent_id = null
  where id = '00000000-0000-0000-0000-00000000d0f2' $$,
  'DOC-49 : « Mango Bar » passe à la racine');
update public.doc_folders set parent_id = '00000000-0000-0000-0000-00000000d0f1'
  where id = '00000000-0000-0000-0000-00000000d0f2';

-- DOC-38, DOC-50 : « Partners (copy) », avec « Mango Bar » et sa page, contenu identique.
select lives_ok($$ select public.dupliquer_doc_folder('00000000-0000-0000-0000-00000000d0f1') $$,
  'DOC-38 : le back-office duplique un dossier');
select is((select count(*)::int from public.doc_folders where nom = 'Partners (copy)' and parent_id is null), 1,
  'DOC-50 : la copie s''appelle « Partners (copy) », au même endroit');
select is((
  select p.blocs from public.doc_pages as p
  join public.doc_folders as m on m.id = p.dossier_id and m.nom = 'Mango Bar'
  join public.doc_folders as c on c.id = m.parent_id and c.nom = 'Partners (copy)'
), (select blocs from public.doc_pages where id = '00000000-0000-0000-0000-00000000d0a1'),
  'DOC-50 : la page copiée a le même contenu');
select lives_ok($$ select public.dupliquer_doc_page('00000000-0000-0000-0000-00000000d0a1') $$,
  'DOC-38 : le back-office duplique une page');
select is((select count(*)::int from public.doc_pages where titre = 'Strategy (copy)'
  and dossier_id = '00000000-0000-0000-0000-00000000d0f2'), 1,
  'DOC-38 : la page copiée est au même endroit, « (copy) » en plus');

-- DOC-52 puis DOC-42 : la page mise à la corbeille avant son dossier survit à l'effacement du
-- dossier, et en est détachée (elle reviendra à la racine).
update public.doc_pages set supprime_le = now() where id = '00000000-0000-0000-0000-00000000d0a1';
update public.doc_folders set supprime_le = now() where id = '00000000-0000-0000-0000-00000000d0f2';
select lives_ok($$ select public.effacer_doc_folder('00000000-0000-0000-0000-00000000d0f2') $$,
  'DOC-42 : le back-office efface un dossier');
select is((select count(*)::int from public.doc_folders where id = '00000000-0000-0000-0000-00000000d0f2'), 0,
  'DOC-42 : le dossier est effacé');
select is((select count(*)::int from public.doc_pages where titre = 'Strategy (copy)'
  and dossier_id is null and supprime_le is null), 0,
  'DOC-42 : ce qui est parti avec le dossier est effacé avec lui');
select is((select dossier_id from public.doc_pages where id = '00000000-0000-0000-0000-00000000d0a1'), null,
  'DOC-52 : la page qui avait sa propre ligne reste, détachée');

-- DOC-42 : une page s'efface.
select lives_ok($$ delete from public.doc_pages where id = '00000000-0000-0000-0000-00000000d0a2' $$,
  'DOC-42 : le back-office efface une page');
select is((select count(*)::int from public.doc_pages where id = '00000000-0000-0000-0000-00000000d0a2'), 0,
  'DOC-53 : la page effacée n''existe plus');
reset role;

select * from finish();
rollback;
