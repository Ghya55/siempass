---
type: ecran
titre: "Collaborateurs (temps 1) : authentification obligatoire, deux rôles, la page Collaborators, l'invitation par lien"
statut: à valider
porteur: Quentin
figma:
  - https://www.figma.com/design/rmCEVKTs8zzTMOuSQFnXno/Siempass?node-id=456-14252  # Collaborators · tableau (sombre à côté, 456-14473)
  - https://www.figma.com/design/rmCEVKTs8zzTMOuSQFnXno/Siempass?node-id=456-14500  # Collaborators · vide
  - https://www.figma.com/design/rmCEVKTs8zzTMOuSQFnXno/Siempass?node-id=456-14719  # Collaborators · erreur de chargement
  - https://www.figma.com/design/rmCEVKTs8zzTMOuSQFnXno/Siempass?node-id=456-15060  # fiche · création
  - https://www.figma.com/design/rmCEVKTs8zzTMOuSQFnXno/Siempass?node-id=456-15291  # fiche · création · e-mail déjà pris (COL-17)
  - https://www.figma.com/design/rmCEVKTs8zzTMOuSQFnXno/Siempass?node-id=456-15518  # fiche · échec d'enregistrement (COL-23)
  - https://www.figma.com/design/rmCEVKTs8zzTMOuSQFnXno/Siempass?node-id=456-12529  # fiche · Not invited
  - https://www.figma.com/design/rmCEVKTs8zzTMOuSQFnXno/Siempass?node-id=456-13555  # fiche · Invited
  - https://www.figma.com/design/rmCEVKTs8zzTMOuSQFnXno/Siempass?node-id=456-13786  # fiche · Active
  - https://www.figma.com/design/rmCEVKTs8zzTMOuSQFnXno/Siempass?node-id=456-14021  # fiche · Access removed
  - https://www.figma.com/design/rmCEVKTs8zzTMOuSQFnXno/Siempass?node-id=456-15746  # lien d'invitation affiché
  - https://www.figma.com/design/rmCEVKTs8zzTMOuSQFnXno/Siempass?node-id=456-15975  # lien d'invitation · Copied
  - https://www.figma.com/design/rmCEVKTs8zzTMOuSQFnXno/Siempass?node-id=456-16210  # confirmation Remove access (COL-9)
  - https://www.figma.com/design/rmCEVKTs8zzTMOuSQFnXno/Siempass?node-id=456-16591  # Join SiemPass (sombre à côté, 456-16620)
  - https://www.figma.com/design/rmCEVKTs8zzTMOuSQFnXno/Siempass?node-id=456-16634  # Join SiemPass · mot de passe trop court (COL-19)
  - https://www.figma.com/design/rmCEVKTs8zzTMOuSQFnXno/Siempass?node-id=456-16664  # Join SiemPass · lien qui ne marche plus (COL-18)
  - https://www.figma.com/design/rmCEVKTs8zzTMOuSQFnXno/Siempass?node-id=456-16686  # Events · vue collaborateur (sombre à côté, 456-16820)
  - https://www.figma.com/design/rmCEVKTs8zzTMOuSQFnXno/Siempass?node-id=287-721  # AdminSidebar : active=Collaborators (admin), role=collaborator
maj: 2026-12-15
---
*Préfixe des identifiants : `COL-`. Besoin de l'associé (Clinton), rapporté par Ghya le 11/12 : des personnes de terrain, internes mais hors du noyau, proposent des événements. Recoupée le 15/12 sur décision de Ghya, en deux temps : **temps 1** (cette spec) le collaborateur, ses droits et la mise à plat de l'authentification du back-office ; **temps 2** les statuts de l'événement et la proposition ([Proposition d'événement](proposition-evenement.md)). Écarts nommés : `projet.md` ne connaît que trois personas (visiteur, partenaire, admin) et les rôles `admin` et `partner` ; le collaborateur est un quatrième, demandé par l'associé, et `partner` n'est pas un rôle de compte ([COL-35](#col-35)). La [décision d'authentification](../decisions/2026-11-10-authentification.md) écartait toute distinction de rôles en base « tant qu'il n'y a qu'un rôle authentifié » : cette spec en crée deux.*

## Intention
L'admin ajoute une personne de terrain et lui transmet un lien ; cette personne se connecte et n'accède qu'à une seule page, celle où elle proposera des événements.

## Blocs
1. **Le collaborateur.** Une personne interne, sans droit sur rien d'autre que sa page. Il y en aura beaucoup (au moins une dizaine après un mois, selon Ghya).

| Donnée | Libellé | Type | Obligatoire | Exemple |
|---|---|---|---|---|
| Prénom | « First name » | texte court | oui | « Max » |
| E-mail | « Email » | e-mail, unique | oui | « max@exemple.com » |
| État | « Status » | « Not invited », « Invited », « Active », « Access removed » | auto | « Invited » |

2. **Page « Collaborators » (back-office, desktop, admin seulement).** Entrée du menu général de l'admin, avec « Partners », « Venues », « Events » et les autres, en dernière position du groupe ; jamais sous le séparateur de la zone interne (tranché par Ghya le 15/12). Titre « Collaborators », bouton « Add a collaborator ». Tableau, une ligne par collaborateur, du plus récent au plus ancien ; colonnes « Name », « Email », « Status ». Vide : « No collaborators yet ». Échec de lecture : « Couldn't load collaborators. Reload the page. » à la place du tableau.
3. **Fiche du collaborateur (panneau de droite, même geste que Partners).** En haut, les actions selon l'état : « Invite » (« Not invited », « Invited », « Access removed ») ; « Remove access » (« Invited », « Active »). Dessous, « First name » et « Email », puis « Save » en pied. En création, titre « New collaborator », aucune action en haut ; après « Save », le panneau montre la fiche, état « Not invited ».
4. **Le lien d'invitation.** « Invite » affiche dans le panneau le lien, « Copy link » (qui devient « Copied ») et « Send this link yourself. It works once and expires in 7 days. ».
5. **L'écran d'arrivée (ouvert par le lien, sans session).** Titre « Join SiemPass », « Hi <first name>, choose a password to access the back-office. », champ « Password » (aide « At least 8 characters »), bouton « Join ». Réussi : la personne est connectée et arrive sur ~~« Events »~~ sa page (bloc 6). Corrigé le 15/12.
6. **Le back-office du collaborateur : une seule page, « Events ».** C'est la même page « Events » que celle de l'admin, à la même adresse, avec un autre visage selon le rôle (tranché par Ghya le 15/12 : pas de page à part). Le menu du collaborateur ne porte que « Events », plus le compte et « Sign out » communs au back-office ; ni séparateur, ni « Documentation », ni « Collaborators ». Au temps 1, sa vue ne montre aucun événement : seulement « Coming soon. This is where you'll propose events for SiemPass. » (hypothèse produit de Richard). La proposition et la liste de ses propres propositions arrivent au temps 2 ([PROP-5](proposition-evenement.md#prop-5)).
7. ~~**Les événements, avec un état** (complète [events.md](events.md)). Le tableau gagne « Status » (« Draft » ou « Live ») et, pour l'admin seulement, « Created by » (le prénom). La fiche de l'admin porte en haut « Publish » (brouillon) ou « Back to draft » (en ligne).~~ Barré le 15/12 : le collaborateur ne voit pas « Events » ; les statuts de l'événement sont du temps 2 ([Proposition d'événement](proposition-evenement.md)).

## Règles
**COL-1 — Deux rôles fixes.** Un compte du back-office est `admin` ou `collaborator`. Pas de droits réglables par personne : un besoin nouveau du collaborateur se tranche pour le rôle entier, par une décision ou une spec. Tranché par Ghya le 15/12.

**COL-2 — ~~Le collaborateur crée des événements, rien d'autre.~~** ~~Il lit tous les événements (pour éviter les doublons), en crée, et ne modifie que ses propres brouillons. Partenaires, lieux, passes, ventes, artistes, documentation et collaborateurs lui sont fermés. Des lieux, il ne lit que le nom, pour choisir « Venue ».~~ Barré le 15/12 par Ghya : il n'a accès qu'à une seule page ([COL-31](#col-31)) et ne lit rien d'autre, ni événements ni lieux.

**COL-3 — ~~Le collaborateur ne publie jamais.~~** ~~Il n'a ni « Publish » ni « Back to draft ». Un événement en ligne, même le sien, s'affiche en lecture seule pour lui, sans « Save ».~~ Barré le 15/12 : plus d'état Draft / Live ; qui pose quel statut est réglé par [PROP-3](proposition-evenement.md#prop-3).

**COL-4 — Toute autre adresse ramène à sa page.** Un collaborateur connecté qui ouvre une autre adresse du back-office arrive sur « Events », dans sa vue, sans message.

**COL-5 — L'admin fait tout.** Il ~~crée, modifie et publie tout événement, quel qu'en soit l'auteur, et~~ garde tous les droits actuels du back-office et gère les collaborateurs. Les comptes existants (Ghya, l'associé) sont admins sans aucun geste. Corrigé le 15/12.

**COL-6 — Un compte sans rôle n'a aucun droit.** Un compte connecté qui n'est ni admin ni collaborateur actif ne lit et n'écrit rien ; il voit l'écran de connexion. Referme la question ouverte 1 de la [décision d'authentification](../decisions/2026-11-10-authentification.md) : une inscription libre ne donne plus accès à rien.

**COL-7 — Aucun e-mail n'est envoyé.** L'admin transmet le lien lui-même (message, WhatsApp). Comme le lien d'accès d'un partenaire ([PART-7](partenaire.md#part-7)), mais il mène à un vrai compte avec mot de passe.

**COL-8 — Un lien : un usage, 7 jours.** Le lien sert une fois et expire 7 jours après sa création (hypothèse produit). « Invite » à nouveau crée un nouveau lien et rend le précédent inutilisable. Choisir son mot de passe passe l'état à « Active ».

**COL-9 — « Remove access » coupe tout, tout de suite.** Il demande « Remove access? », « <first name> won't be able to sign in anymore. », « Remove access » / « Cancel ». L'effet est immédiat, session ouverte comprise : la requête suivante n'a plus aucun droit. L'état passe à « Access removed ». La personne n'est jamais supprimée. ~~« Their events stay. » ; ses événements restent, avec son prénom en « Created by ».~~ Barré le 15/12 : au temps 1 un collaborateur n'a rien saisi ; le sort de ses propositions est du temps 2.

**COL-10 — Redonner l'accès.** « Invite » sur « Access removed » crée un nouveau lien ; la personne y choisit un nouveau mot de passe et redevient « Active ».

**COL-11 — Ce qui se modifie.** « First name » se modifie toujours ; « Email » tant que l'état n'est pas « Active » (c'est l'identifiant de connexion).

**COL-12 — ~~Un événement naît en brouillon.~~** ~~Créé par un collaborateur ou un admin : « Draft » ; « Publish » / « Back to draft » comme un lieu.~~ Barré le 15/12 : remplacé par les cinq statuts du temps 2 ([PROP-2](proposition-evenement.md#prop-2)).

**COL-13 — ~~Les événements existants sont en ligne.~~** ~~Chaque événement déjà saisi devient « Live », sans auteur.~~ Barré le 15/12 : le sort des événements existants est ouvert au temps 2 ([Proposition d'événement](proposition-evenement.md), « Ouvert pour Ghya »). Au temps 1, les événements ne changent pas.

**COL-14 — ~~Seul un événement en ligne sort.~~** ~~« Selected events », « All events » et le site ne retiennent que « Live ».~~ Barré le 15/12 : dépendait de l'état Draft / Live ; repris par [PROP-4](proposition-evenement.md#prop-4).

**COL-15 — ~~Le formulaire de l'événement ne change pas.~~** Barré le 15/12 : le collaborateur ne touche pas au formulaire de l'événement ; la proposition est un objet du temps 2 ([PROP-5](proposition-evenement.md#prop-5)).

**COL-16 — Interface en anglais.** Les textes entre « » sont les libellés exacts ([VEN-18](venues.md#ven-18)).

**COL-31 — Une seule page, la même que l'admin.** Le collaborateur n'accède, dans le back-office, qu'à la page « Events », dans la vue de son rôle : il n'y voit pas les événements des admins ni ceux des autres collaborateurs. Il ne lit ni ne modifie rien d'autre : partenaires, lieux, passes, ventes, artistes, documentation, collaborateurs. Les accès s'ouvriront étape par étape, chacun par une décision. Tranché par Ghya le 15/12.

**COL-32 — Pas d'anonyme au back-office.** Toute page du back-office exige une session d'un compte admin ou collaborateur actif ; sans session, elle mène à la connexion. Seuls l'écran de connexion et l'écran d'arrivée (bloc 5) s'ouvrent sans session. Tranché par Ghya le 15/12.

## Cas limites
**COL-17 — E-mail déjà pris.** « Save » refuse un e-mail déjà porté par un collaborateur ou un admin : « This email is already used. » sous le champ.

**COL-18 — Lien expiré, déjà utilisé ou remplacé.** L'écran d'arrivée affiche seulement « This link no longer works. Ask for a new one. ». L'état reste « Invited ».

**COL-19 — Mot de passe trop court.** « Join » refuse et marque le champ : « At least 8 characters ».

**COL-20 — ~~Événement repassé en brouillon alors qu'il est dans un pass.~~** Barré le 15/12 : dépendait de l'état Draft / Live ; voir [PROP-4](proposition-evenement.md#prop-4).

**COL-21 — ~~Le collaborateur ouvre le brouillon d'un autre.~~** Barré le 15/12 : il ne voit aucun événement ([COL-31](#col-31)).

**COL-22 — Mot de passe oublié.** Pas de parcours : l'admin fait « Remove access » puis « Invite » ([COL-10](#col-10)).

**COL-23 — Échecs.** « Couldn't save. Try again. » dans le panneau, saisie gardée ; jamais le message de la base.

**COL-33 — Un collaborateur ouvre le lien d'un admin.** Ouvrir l'adresse d'une page admin (lien copié, favori) le ramène à sa page ([COL-4](#col-4)) ; aucune donnée de la page demandée n'est chargée, même brièvement.

## Fini quand
**COL-24 — Ajouter et inviter.** « Add a collaborator », un prénom, un e-mail, « Save » : la ligne apparaît, « Not invited » ; « Invite » affiche un lien que « Copy link » copie.

**COL-25 — Rejoindre.** Le lien ouvert dans un autre navigateur, un mot de passe, « Join » : la personne arrive sur « Events », dans sa vue, la ligne passe « Active » ; le même lien rouvert affiche [COL-18](#col-18).

**COL-26 — ~~Créer en brouillon.~~** Barré le 15/12 : la proposition est du temps 2 ; remplacé par [COL-34](#col-34).

**COL-27 — Fermé en base, pas seulement dans le menu.** Un collaborateur qui appelle l'API directement ne lit ni ne modifie aucune table du back-office : partenaires, lieux ~~(au-delà du nom)~~, événements, passes, ventes, artistes, documentation, collaborateurs, comptes. ~~Ne crée pas d'événement en ligne ; ne publie pas ; ne modifie ni un événement en ligne ni le brouillon d'un autre.~~ Corrigé le 15/12. Ce qu'un visiteur sans session lit sur le site, il le lit aussi, rien de plus.

**COL-28 — Retirer l'accès.** Après « Remove access », la session ouverte du collaborateur ne lit plus rien, sa connexion est refusée~~, ses événements restent~~.

**COL-29 — Rien ne change pour l'existant.** Ghya et l'associé gardent tous leurs droits sans geste ; les événements déjà dans un pass en vente restent visibles sur le site.

**COL-30 — Conforme au Figma.** Les écrans suivent la maquette d'Alex validée par Ghya et l'associé.

**COL-34 — Une seule page.** Connecté en collaborateur : le menu ne montre que « Events », la page affiche le texte d'attente du bloc 6 et aucun événement, et chaque autre adresse du back-office y ramène. Connecté en admin, la même adresse montre la page « Events » complète, inchangée.

**COL-35 — Aucune page anonyme.** Sans session, chaque adresse du back-office (hors connexion et arrivée) mène à la connexion. Le lien d'accès d'un partenaire ([PART-7](partenaire.md#part-7)) n'est pas un compte du back-office : il continue de marcher, inchangé. Tranché par Ghya le 15/12 : on ne touche pas au partenaire pour l'instant ; il aura sa propre connexion plus tard.

## Ouvert pour Ghya
1. **Durée du lien** ([COL-8](#col-8)) : 7 jours, usage unique. D'accord ?
2. **Le texte d'attente** (bloc 6) : « Coming soon. This is where you'll propose events for SiemPass. » D'accord ?

Tant qu'on y est, non fait : envoi d'e-mail, mot de passe oublié, tout accès du collaborateur au-delà de sa page.

## Détails techniques
*Le choix final appartient à Stéphane.*
- **Constat** : toutes les politiques RLS actuelles sont `to authenticated using (true)` ; tout compte connecté est admin de fait. Le temps 1 referme chaque table du back-office (`partners`, `venues`, `events`, `passes`, ventes, `artists`, documentation, `profiles`, collaborateurs, et `leads` avec son bucket de photos : ses politiques par auteur sont nées `to authenticated` faute de rôles, [LEAD-10](leads.md#lead-10) et [LEAD-25](leads.md#lead-25) ne sont tenus qu'à ce moment-là, avec leur test pgTAP du collaborateur) sur une fonction `security definer` du type `est_admin()`, lue depuis une table que le client ne peut pas écrire (skill `backend-supabase`). Aucune politique n'est ouverte au rôle `collaborator` au temps 1 (COL-27).
- **Rôle** : table `profiles` existante (migration `20261115140000`) ou table de rôles liée à `auth.users`. Migration additive qui marque admin chaque compte existant (Ghya, l'associé) : le code de `main` continue de marcher. Un compte sans ligne n'a aucun droit (COL-6).
- **Collaborateurs** : table propre (prénom, e-mail unique insensible à la casse, état, compte lié nullable, empreinte du jeton, expiration), car la personne existe avant son compte. Le jeton n'est stocké qu'en empreinte.
- **Acceptation du lien** : Edge Function (contexte `service_role`) qui vérifie l'empreinte et l'expiration, crée ou réactive le compte avec le mot de passe, lie le rôle, invalide le jeton. « Remove access » : état retiré, que la fonction de rôle lit à chaque requête (effet immédiat), plus blocage du compte auth par la même voie. Aucun secret dans le dépôt.
- **Routage** : le garde de session (`apps/admin/proxy.ts`) lit le rôle côté serveur et redirige le collaborateur avant tout rendu (COL-33). Pages à vérifier pour COL-32 : `/socle` (page de socle hors du groupe `(bo)`) et `/p/[jeton]` (lien partenaire, laissé ouvert, COL-35). La page du collaborateur est `/events`, la même adresse que l'admin : la vue se choisit côté serveur selon le rôle, sans charger les données de la vue admin.
- **`events`** : aucune colonne nouvelle au temps 1 ; les statuts arrivent avec [proposition-evenement.md](proposition-evenement.md#détails-techniques).
- **Tests de droits** (pgTAP) : un fichier par table touchée, avec un compte admin, un collaborateur actif, un collaborateur retiré et un compte sans rôle.
