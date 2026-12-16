-- Leads : la table `leads` et le bucket privé de leurs photos.
--   specs/leads.md (LEAD-1 à LEAD-12, LEAD-20, LEAD-21, LEAD-24, LEAD-25, § Détails techniques)
--
-- Migration ADDITIVE (CLAUDE.md, une seule base) : une table, un bucket et trois fonctions
-- nouveaux, rien d'existant n'est touché. Le code de `main` ne les lit pas.
--
-- Écart décidé par Ghya et Richard (16/12) : la spec conditionne chaque politique à `est_admin()`,
-- qui n'existe pas encore. Les politiques sont `to authenticated`, avec les règles par auteur.
-- Collaborateurs temps 1 les refermera sur les admins (specs/collaborateurs.md § Détails
-- techniques) : d'ici là, LEAD-10 et LEAD-25 ne tiennent que parce que tout compte connecté est
-- un admin.
--
-- Nommage en français, comme `venues` et `doc_pages`. Valeurs techniques de `type` en anglais,
-- comme `venues.categorie`.

-- ── Table ─────────────────────────────────────────────────────────────────────

-- Une photo est rangée dans le dossier de son lead : `<id du lead>/<fichier>`. Les politiques du
-- bucket lisent ce dossier pour appliquer la visibilité du lead à ses fichiers.
create function public.leads_photos_dans_leur_dossier(lead_id uuid, photos text[])
returns boolean
language sql
immutable
set search_path = public
as $$
  select coalesce(bool_and(coalesce(starts_with(photo, lead_id::text || '/'), false)), true)
  from unnest(photos) as photo;
$$;

create table public.leads (
  -- Fourni par le client à la création : les photos s'envoient avant « Save » (LEAD-17), dans
  -- le dossier du lead qui n'existe pas encore.
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  modifie_le timestamptz not null default now(),

  -- LEAD-5, LEAD-9 : le compte qui crée le lead, jamais saisi ni changé. Posé par le défaut ; le
  -- client n'a aucun droit d'écriture sur la colonne (droits par colonne plus bas). Pas de
  -- suppression en cascade : un compte n'est jamais supprimé (COL-9).
  auteur_id uuid not null default auth.uid() references auth.users (id),

  -- LEAD-1, LEAD-14 : le nom suffit ; un texte fait d'espaces ne compte pas.
  nom text not null check (btrim(nom) <> ''),
  -- LEAD-2 : un seul type, toujours rempli, « Venue » par défaut.
  type text not null default 'venue' check (type in ('venue', 'person', 'other')),
  -- LEAD-3, LEAD-15 : gardé tel quel, tout lien web accepté, domaine non vérifié.
  lien_maps text check (lien_maps is null or lien_maps ~* '^https?://\S+$'),
  notes text,
  -- LEAD-4 : chemins dans le bucket `leads`, dans l'ordre d'ajout, cinq au plus. Un tableau sur
  -- la ligne : une écriture enregistre le lead et ses photos, l'ordre est celui du tableau.
  photos text[] not null default '{}'
    check (cardinality(photos) <= 5)
    check (public.leads_photos_dans_leur_dossier(id, photos)),
  -- LEAD-5, LEAD-6 : faux = « Private », vrai = « Shared ». Un lead naît privé.
  partage boolean not null default false
);

comment on table public.leads is
  'Un lead de prospection : lieu repéré, personne rencontrée ou idée (specs/leads.md).';
comment on column public.leads.photos is
  'Chemins dans le bucket privé `leads`, `<id du lead>/<fichier>`, cinq au plus (LEAD-4).';

-- La liste et le tableau vont du plus récent au plus ancien (bloc 2, bloc 5).
create index leads_created_at_idx on public.leads (created_at desc);
create index leads_auteur_idx on public.leads (auteur_id);

-- La date de modification suit chaque enregistrement, quel que soit l'écran : le client n'a pas
-- le droit d'écrire la colonne.
create function public.leads_dater_modification()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.modifie_le := now();
  return new;
end;
$$;

create trigger leads_modifie_le
  before update on public.leads
  for each row execute function public.leads_dater_modification();

-- ── Droits ────────────────────────────────────────────────────────────────────
alter table public.leads enable row level security;

-- LEAD-5, LEAD-6, LEAD-24 : on lit ses leads, privés ou partagés, et les leads partagés des autres.
create policy leads_lecture on public.leads
  for select to authenticated
  using (auteur_id = auth.uid() or partage);

-- LEAD-9 : l'auteur est le compte connecté. Le client ne peut pas écrire `auteur_id` (droits par
-- colonne) ; la vérification ferme aussi une écriture qui passerait par un autre chemin.
create policy leads_ajout on public.leads
  for insert to authenticated
  with check (auteur_id = auth.uid());

-- LEAD-6 : l'auteur modifie son lead ; tout le monde modifie un lead partagé. La vérification sur
-- la ligne modifiée garantit que seul l'auteur le repasse en privé (« Make private ») : un autre
-- qui écrit `partage = false` est refusé. LEAD-20 : un lead redevenu privé n'est plus atteint
-- par la mise à jour d'un autre (aucune ligne modifiée).
create policy leads_modification on public.leads
  for update to authenticated
  using (auteur_id = auth.uid() or partage)
  with check (auteur_id = auth.uid() or partage);

-- LEAD-8 : suppression par l'auteur seul, même d'un lead partagé.
create policy leads_suppression on public.leads
  for delete to authenticated
  using (auteur_id = auth.uid());

-- LEAD-12, LEAD-25 : rien pour le site public ni sans session.
revoke all on public.leads from anon;

-- LEAD-5, LEAD-9 : à la création, le client écrit le contenu et l'identifiant ; l'auteur, la
-- visibilité (privé) et les dates sont ceux de la base. Ensuite, il ne modifie que le contenu
-- et la visibilité : l'auteur ne change pas.
revoke insert, update on public.leads from authenticated;
grant insert (id, nom, type, lien_maps, notes, photos) on public.leads to authenticated;
grant update (nom, type, lien_maps, notes, photos, partage) on public.leads to authenticated;

-- ── Lead devenu inaccessible (LEAD-20, LEAD-21) ───────────────────────────────
-- Une mise à jour refusée par les droits ne modifie aucune ligne, sans dire pourquoi : le client
-- ne voit plus le lead, qu'il ait été supprimé ou rendu privé. Cette fonction le lui dit, pour
-- afficher « This lead no longer exists. » ou « This lead is no longer shared. ». Elle ne répond
-- que sur un identifiant déjà connu du client et ne rend rien du contenu.
create function public.lead_inaccessible(lead_id uuid)
returns text
language sql
stable
security definer
set search_path = public
as $$
  select case
    when l.id is null then 'supprime'
    when l.auteur_id = auth.uid() or l.partage then null
    else 'prive'
  end
  from (select 1) as une_ligne
  left join public.leads as l on l.id = lead_id;
$$;

revoke all on function public.lead_inaccessible(uuid) from public, anon;
grant execute on function public.lead_inaccessible(uuid) to authenticated;

-- ── Photos ────────────────────────────────────────────────────────────────────
-- Bucket PRIVÉ (LEAD-12, LEAD-25), distinct de celui des lieux : aucune URL publique, lecture par
-- URL signée, que Storage ne délivre qu'à un compte qui peut lire le fichier. Photos réduites
-- sur le téléphone en JPEG ou WebP avant l'envoi (LEAD-4, LEAD-26) : 5 Mo couvrent largement une
-- photo de 1600 px.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('leads', 'leads', false, 5242880, array['image/jpeg', 'image/webp'])
on conflict (id) do nothing;

-- Un dossier « en attente » : un identifiant de lead bien formé qu'aucun lead ne porte encore.
-- C'est le cas des photos envoyées pendant une création, avant « Save » (LEAD-17). Sans session
-- de droits (security definer) : un lead privé d'un autre compte n'est pas en attente, même si
-- son auteur seul le voit.
create function public.leads_dossier_en_attente(dossier text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select dossier ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
    and not exists (select 1 from public.leads as l where l.id::text = dossier);
$$;

revoke all on function public.leads_dossier_en_attente(text) from public, anon;
grant execute on function public.leads_dossier_en_attente(text) to authenticated;

-- Un fichier du bucket suit son lead : celui qui voit le lead (donc peut le modifier) lit, ajoute
-- et retire ses photos. La sous-requête sur `leads` passe par les droits de `leads` : la règle
-- n'est écrite qu'une fois. Avant « Save », seul celui qui a envoyé le fichier y a accès.
-- Pas de modification d'un fichier : une photo s'ajoute ou se retire.
create policy leads_photos_lecture on storage.objects
  for select to authenticated
  using (
    bucket_id = 'leads'
    and (
      exists (select 1 from public.leads as l where l.id::text = (storage.foldername(name))[1])
      or (owner_id = auth.uid()::text and public.leads_dossier_en_attente((storage.foldername(name))[1]))
    )
  );

create policy leads_photos_ajout on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'leads'
    and (
      exists (select 1 from public.leads as l where l.id::text = (storage.foldername(name))[1])
      or (owner_id = auth.uid()::text and public.leads_dossier_en_attente((storage.foldername(name))[1]))
    )
  );

-- LEAD-8 : la base ne peut pas supprimer proprement un fichier de Storage (le fichier vit hors
-- de Postgres ; effacer la ligne de `storage.objects` le laisserait orphelin). C'est le client
-- de l'auteur qui retire les fichiers du dossier par l'API Storage, puis supprime la ligne : il
-- les atteint tous, puisqu'il voit son lead. Même chemin pour une photo retirée du formulaire.
create policy leads_photos_suppression on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'leads'
    and (
      exists (select 1 from public.leads as l where l.id::text = (storage.foldername(name))[1])
      or (owner_id = auth.uid()::text and public.leads_dossier_en_attente((storage.foldername(name))[1]))
    )
  );

revoke all on function public.leads_photos_dans_leur_dossier(uuid, text[]) from public, anon;
revoke all on function public.leads_dater_modification() from public, anon, authenticated;
