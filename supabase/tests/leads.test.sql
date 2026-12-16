-- Droits sur `leads` et sur le bucket privé de leurs photos.
--   specs/leads.md : LEAD-1, LEAD-2, LEAD-4, LEAD-5, LEAD-6, LEAD-8, LEAD-9, LEAD-12, LEAD-14,
--   LEAD-15, LEAD-20, LEAD-21, LEAD-24, LEAD-25.
-- Trois cas : l'auteur, un autre compte connecté, un visiteur sans session. Les cas
-- « collaborateur » et « compte sans rôle » viendront avec Collaborateurs temps 1, qui refermera
-- ces politiques sur les admins.
-- Lancé par `supabase test db` (CI, base jetable). Tout se passe dans une transaction annulée.
begin;
create extension if not exists pgtap with schema extensions;
set local search_path = public, extensions;

select plan(54);

-- Storage refuse les suppressions SQL directes dans ses tables (il doit aussi effacer le fichier).
-- Le client passe par l'API Storage, qui fait la même suppression sous les mêmes politiques ; ce
-- réglage laisse le test les exercer en SQL.
set local storage.allow_delete_query = 'true';

-- ── Données fictives ──────────────────────────────────────────────────────────
-- a1 : l'auteur (Clinton dans LEAD-24) ; a2 : un autre compte connecté (Ghya).
insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-0000000000a1', 'author-test@siempass.com'),
  ('00000000-0000-0000-0000-0000000000a2', 'other-test@siempass.com');

-- e1 : lead privé, e2 : lead qui sera partagé, e9 : identifiant qu'aucun lead ne porte
-- (dossier d'une création en cours, LEAD-17).

-- ── L'auteur ──────────────────────────────────────────────────────────────────
set local role authenticated;
set local request.jwt.claims = '{"sub": "00000000-0000-0000-0000-0000000000a1", "role": "authenticated"}';

select lives_ok($$ insert into storage.objects (bucket_id, name, owner_id) values
  ('leads', '00000000-0000-0000-0000-0000000000e1/menu.jpg', '00000000-0000-0000-0000-0000000000a1') $$,
  'LEAD-17 : une photo s''envoie avant « Save », dans le dossier du futur lead');
select is((select count(*)::int from storage.objects where bucket_id = 'leads'), 1,
  'LEAD-17 : celui qui l''a envoyée voit sa vignette avant « Save »');

select lives_ok($$ insert into public.leads (id, nom, photos) values
  ('00000000-0000-0000-0000-0000000000e1', 'Mango Bar', array['00000000-0000-0000-0000-0000000000e1/menu.jpg']) $$,
  'LEAD-1 : le nom suffit à enregistrer');
select is((select auteur_id from public.leads where id = '00000000-0000-0000-0000-0000000000e1'),
  '00000000-0000-0000-0000-0000000000a1'::uuid, 'LEAD-9 : l''auteur est le compte connecté');
select is((select partage from public.leads where id = '00000000-0000-0000-0000-0000000000e1'), false,
  'LEAD-5 : un lead naît privé');
select is((select type from public.leads where id = '00000000-0000-0000-0000-0000000000e1'), 'venue',
  'LEAD-2 : « Venue » par défaut');

select throws_ok($$ insert into public.leads (nom, auteur_id) values
  ('Usurped', '00000000-0000-0000-0000-0000000000a2') $$, '42501', null,
  'LEAD-9 : le client ne choisit pas l''auteur');
select throws_ok($$ insert into public.leads (nom, partage) values ('Born shared', true) $$, '42501', null,
  'LEAD-5 : un lead ne naît pas partagé');
select throws_ok($$ insert into public.leads (nom) values ('  ') $$, '23514', null,
  'LEAD-14 : un nom vide ne s''enregistre pas');
select throws_ok($$ insert into public.leads (nom, type) values ('No type', null) $$, '23502', null,
  'LEAD-2 : un lead a toujours un type');
select throws_ok($$ insert into public.leads (nom, type) values ('Odd type', 'partner') $$, '23514', null,
  'LEAD-2 : trois types seulement');
select throws_ok($$ insert into public.leads (nom, lien_maps) values ('Not a link', 'Mango Bar, Pub Street') $$,
  '23514', null, 'LEAD-15 : un texte qui n''est pas un lien web ne s''enregistre pas');
select lives_ok($$ insert into public.leads (nom, lien_maps, type) values
  ('Linked', 'https://maps.app.goo.gl/abc123', 'person') $$, 'LEAD-3 : un lien web s''enregistre tel quel');
select throws_ok($$ insert into public.leads (id, nom, photos) values ('00000000-0000-0000-0000-0000000000e3', 'Six photos',
  array['00000000-0000-0000-0000-0000000000e3/1.jpg', '00000000-0000-0000-0000-0000000000e3/2.jpg',
        '00000000-0000-0000-0000-0000000000e3/3.jpg', '00000000-0000-0000-0000-0000000000e3/4.jpg',
        '00000000-0000-0000-0000-0000000000e3/5.jpg', '00000000-0000-0000-0000-0000000000e3/6.jpg']) $$,
  '23514', null, 'LEAD-4 : cinq photos au plus');
select throws_ok($$ insert into public.leads (id, nom, photos) values ('00000000-0000-0000-0000-0000000000e3',
  'Borrowed photo', array['00000000-0000-0000-0000-0000000000e1/menu.jpg']) $$,
  '23514', null, 'une photo est rangée dans le dossier de son propre lead');

insert into storage.objects (bucket_id, name, owner_id) values
  ('leads', '00000000-0000-0000-0000-0000000000e9/draft.jpg', '00000000-0000-0000-0000-0000000000a1');
select lives_ok($$ insert into public.leads (id, nom) values ('00000000-0000-0000-0000-0000000000e2', 'Sok Dara') $$,
  'l''auteur crée un second lead');
select lives_ok($$ update public.leads set partage = true where id = '00000000-0000-0000-0000-0000000000e2' $$,
  'LEAD-6 : « Share with team »');
select lives_ok($$ insert into storage.objects (bucket_id, name, owner_id) values
  ('leads', '00000000-0000-0000-0000-0000000000e2/room.jpg', '00000000-0000-0000-0000-0000000000a1') $$,
  'l''auteur ajoute une photo à son lead');
reset role;

-- ── Un autre compte connecté ──────────────────────────────────────────────────
set local role authenticated;
set local request.jwt.claims = '{"sub": "00000000-0000-0000-0000-0000000000a2", "role": "authenticated"}';

select is((select array_agg(nom order by nom) from public.leads), array['Sok Dara'],
  'LEAD-24 : un autre compte ne voit que le lead partagé');
select is((select count(*)::int from storage.objects
  where bucket_id = 'leads' and name like '00000000-0000-0000-0000-0000000000e1/%'), 0,
  'LEAD-24 : les photos d''un lead privé sont illisibles pour un autre (donc pas d''URL signée)');
select is((select count(*)::int from storage.objects
  where bucket_id = 'leads' and name like '00000000-0000-0000-0000-0000000000e2/%'), 1,
  'LEAD-6 : les photos d''un lead partagé sont lisibles par l''équipe');

select is((select count(*)::int from storage.objects
  where bucket_id = 'leads' and name like '00000000-0000-0000-0000-0000000000e9/%'), 0,
  'LEAD-17 : la photo d''une création en cours n''est lisible que par celui qui l''a envoyée');
update public.leads set nom = 'Hijacked' where id = '00000000-0000-0000-0000-0000000000e1';
delete from public.leads where id = '00000000-0000-0000-0000-0000000000e1';
delete from storage.objects where name like '00000000-0000-0000-0000-0000000000e1/%';
select throws_ok($$ insert into storage.objects (bucket_id, name, owner_id) values
  ('leads', '00000000-0000-0000-0000-0000000000e1/intruder.jpg', '00000000-0000-0000-0000-0000000000a2') $$,
  '42501', null, 'LEAD-5 : un autre n''ajoute pas de photo à un lead privé');
select is(public.lead_inaccessible('00000000-0000-0000-0000-0000000000e1'), 'prive',
  'LEAD-20 : la base dit à l''autre que le lead n''est plus partagé');

select lives_ok($$ update public.leads set notes = 'Back room for 40 people', type = 'venue'
  where id = '00000000-0000-0000-0000-0000000000e2' $$, 'LEAD-6 : un autre complète un lead partagé');
select is((select notes from public.leads where id = '00000000-0000-0000-0000-0000000000e2'),
  'Back room for 40 people', 'LEAD-6 : la modification est enregistrée');
select is((select auteur_id from public.leads where id = '00000000-0000-0000-0000-0000000000e2'),
  '00000000-0000-0000-0000-0000000000a1'::uuid, 'LEAD-9 : une modification par un autre ne change pas l''auteur');
select is(public.lead_inaccessible('00000000-0000-0000-0000-0000000000e2'), null,
  'un lead partagé est accessible');
select lives_ok($$ insert into storage.objects (bucket_id, name, owner_id) values
  ('leads', '00000000-0000-0000-0000-0000000000e2/bar.jpg', '00000000-0000-0000-0000-0000000000a2') $$,
  'LEAD-6 : un autre ajoute une photo à un lead partagé');
select throws_ok($$ update public.leads set partage = false where id = '00000000-0000-0000-0000-0000000000e2' $$,
  '42501', null, 'LEAD-6 : un autre ne repasse pas un lead partagé en privé');
select throws_ok($$ update public.leads set auteur_id = '00000000-0000-0000-0000-0000000000a2'
  where id = '00000000-0000-0000-0000-0000000000e2' $$, '42501', null,
  'LEAD-9 : un autre ne change pas l''auteur');
select throws_ok($$ update public.leads set created_at = now() - interval '1 year'
  where id = '00000000-0000-0000-0000-0000000000e2' $$, '42501', null,
  'la date de création ne se réécrit pas');
delete from public.leads where id = '00000000-0000-0000-0000-0000000000e2';
select is((select count(*)::int from public.leads where id = '00000000-0000-0000-0000-0000000000e2'), 1,
  'LEAD-8 : un autre ne supprime pas un lead partagé');
select is(public.lead_inaccessible('00000000-0000-0000-0000-0000000000e9'), 'supprime',
  'LEAD-21 : la base dit qu''un lead n''existe plus');
reset role;

-- ── L'auteur, de nouveau ──────────────────────────────────────────────────────
set local role authenticated;
set local request.jwt.claims = '{"sub": "00000000-0000-0000-0000-0000000000a1", "role": "authenticated"}';

select is((select nom from public.leads where id = '00000000-0000-0000-0000-0000000000e1'), 'Mango Bar',
  'LEAD-5 : un autre n''a pas modifié le lead privé');
select is((select count(*)::int from storage.objects
  where bucket_id = 'leads' and name like '00000000-0000-0000-0000-0000000000e1/%'), 1,
  'LEAD-5 : un autre n''a pas retiré les photos du lead privé');
select throws_ok($$ update public.leads set modifie_le = now() - interval '1 year'
  where id = '00000000-0000-0000-0000-0000000000e2' $$, '42501', null,
  'la date de modification est posée par la base, pas par le client');
select is((select count(*)::int from storage.objects
  where bucket_id = 'leads' and name like '00000000-0000-0000-0000-0000000000e2/%'), 2,
  'l''auteur voit la photo ajoutée par un autre à son lead partagé');

-- LEAD-20 : rendu privé, le lead échappe à l'autre, même en cours de modification.
select lives_ok($$ update public.leads set partage = false where id = '00000000-0000-0000-0000-0000000000e2' $$,
  'LEAD-6 : l''auteur seul repasse son lead en privé (« Make private »)');
reset role;

set local role authenticated;
set local request.jwt.claims = '{"sub": "00000000-0000-0000-0000-0000000000a2", "role": "authenticated"}';
select is((select count(*)::int from public.leads), 0, 'LEAD-20 : rendu privé, le lead disparaît pour l''autre');
update public.leads set nom = 'Late save' where id = '00000000-0000-0000-0000-0000000000e2';
select is(public.lead_inaccessible('00000000-0000-0000-0000-0000000000e2'), 'prive',
  'LEAD-20 : son « Save » échoue sur « This lead is no longer shared. »');
select is((select count(*)::int from storage.objects where bucket_id = 'leads'), 0,
  'LEAD-20 : ni ses photos, pas même celle qu''il a ajoutée');
reset role;

-- LEAD-8 : le client de l'auteur retire les fichiers du dossier, puis la ligne.
set local role authenticated;
set local request.jwt.claims = '{"sub": "00000000-0000-0000-0000-0000000000a1", "role": "authenticated"}';
select is((select nom from public.leads where id = '00000000-0000-0000-0000-0000000000e2'), 'Sok Dara',
  'LEAD-20 : le « Save » tardif n''a rien écrit');
delete from storage.objects where bucket_id = 'leads' and name like '00000000-0000-0000-0000-0000000000e2/%';
select is((select count(*)::int from storage.objects
  where bucket_id = 'leads' and name like '00000000-0000-0000-0000-0000000000e2/%'), 0,
  'LEAD-8 : l''auteur retire toutes les photos de son lead, même celles d''un autre');
select lives_ok($$ delete from public.leads where id = '00000000-0000-0000-0000-0000000000e2' $$,
  'LEAD-8 : l''auteur supprime son lead');
select is((select count(*)::int from public.leads where id = '00000000-0000-0000-0000-0000000000e2'), 0,
  'LEAD-8 : le lead a disparu');
reset role;

-- ── Visiteur sans session (LEAD-12, LEAD-25) ──────────────────────────────────
set local role anon;
set local request.jwt.claims = '{"role": "anon"}';
select throws_ok($$ select nom from public.leads $$, '42501', null, 'LEAD-25 : anon ne lit aucun lead');
select throws_ok($$ insert into public.leads (nom) values ('Intruder') $$, '42501', null,
  'LEAD-25 : anon ne crée pas de lead');
select throws_ok($$ update public.leads set nom = 'Intruder' $$, '42501', null,
  'LEAD-25 : anon ne modifie aucun lead');
select throws_ok($$ delete from public.leads $$, '42501', null, 'LEAD-25 : anon ne supprime aucun lead');
select is((select count(*)::int from storage.objects where bucket_id = 'leads'), 0,
  'LEAD-25 : anon ne lit aucune photo de lead');
select throws_ok($$ insert into storage.objects (bucket_id, name) values
  ('leads', '00000000-0000-0000-0000-0000000000e9/intruder.jpg') $$, '42501', null,
  'LEAD-25 : anon n''envoie pas de photo');
select throws_ok($$ select public.lead_inaccessible('00000000-0000-0000-0000-0000000000e1') $$, '42501', null,
  'anon n''interroge pas l''état d''un lead');
reset role;

select is((select public from storage.buckets where id = 'leads'), false,
  'LEAD-12 : le bucket des photos est privé, sans URL publique');

select * from finish();
rollback;
