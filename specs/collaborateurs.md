---
type: ecran
titre: "Collaborateurs : un rôle interne limité, la page Collaborators et l'invitation par lien"
statut: à valider
porteur: Quentin
figma: []
maj: 2026-12-11
---
*Préfixe des identifiants : `COL-`. Besoin de l'associé (Clinton), rapporté par Ghya le 11/12 : des personnes de terrain, internes mais hors du noyau, saisissent des événements au back-office sans jamais les mettre en ligne. Écarts nommés : `projet.md` ne connaît que trois personas (visiteur, partenaire, admin) et les rôles `admin` et `partner` ; le collaborateur est un quatrième, demandé par l'associé. La [décision d'authentification](../decisions/2026-11-10-authentification.md) écartait toute distinction de rôles en base « tant qu'il n'y a qu'un rôle authentifié » : cette spec en crée deux. Elle complète [Événements](events.md), qui gagne un état.*

## Intention
L'admin ajoute une personne de terrain et lui transmet un lien ; cette personne crée des événements en brouillon, que l'admin relit et met en ligne.

## Blocs
1. **Le collaborateur.** Une personne interne, sans droit sur rien d'autre que la saisie d'événements.

| Donnée | Libellé | Type | Obligatoire | Exemple |
|---|---|---|---|---|
| Prénom | « First name » | texte court | oui | « Max » |
| E-mail | « Email » | e-mail, unique | oui | « max@exemple.com » |
| État | « Status » | « Not invited », « Invited », « Active », « Access removed » | auto | « Invited » |

2. **Page « Collaborators » (back-office, desktop, admin seulement).** Entrée du menu sous le séparateur, au-dessus de « Documentation » ([documentation.md](documentation.md)). Titre « Collaborators », bouton « Add a collaborator ». Tableau, une ligne par collaborateur, du plus récent au plus ancien ; colonnes « Name », « Email », « Status ». Vide : « No collaborators yet ». Échec de lecture : « Couldn't load collaborators. Reload the page. » à la place du tableau.
3. **Fiche du collaborateur (panneau de droite, même geste que Partners).** En haut, les actions selon l'état : « Invite » (« Not invited », « Invited », « Access removed ») ; « Remove access » (« Invited », « Active »). Dessous, « First name » et « Email », puis « Save » en pied. En création, titre « New collaborator », aucune action en haut ; après « Save », le panneau montre la fiche, état « Not invited ».
4. **Le lien d'invitation.** « Invite » affiche dans le panneau le lien, « Copy link » (qui devient « Copied ») et « Send this link yourself. It works once and expires in 7 days. ».
5. **L'écran d'arrivée (ouvert par le lien, sans session).** Titre « Join SiemPass », « Hi <first name>, choose a password to access the back-office. », champ « Password » (aide « At least 8 characters »), bouton « Join ». Réussi : la personne est connectée et arrive sur « Events ».
6. **Le back-office du collaborateur.** Le menu ne porte que « Events » ; ni séparateur, ni « Documentation », ni « Collaborators ».
7. **Les événements, avec un état** (complète [events.md](events.md)). Le tableau gagne « Status » (« Draft » ou « Live ») et, pour l'admin seulement, « Created by » (le prénom). La fiche de l'admin porte en haut « Publish » (brouillon) ou « Back to draft » (en ligne).

## Règles
**COL-1 — Deux rôles fixes.** Un compte du back-office est `admin` ou `collaborator`. Pas de droits réglables par personne : un besoin nouveau du collaborateur se tranche pour le rôle entier, par une spec.

**COL-2 — Le collaborateur crée des événements, rien d'autre.** Il lit tous les événements (pour éviter les doublons), en crée, et ne modifie que ses propres brouillons. Partenaires, lieux, passes, ventes, artistes, documentation et collaborateurs lui sont fermés. Des lieux, il ne lit que le nom, pour choisir « Venue ». Hypothèse produit.

**COL-3 — Le collaborateur ne publie jamais.** Il n'a ni « Publish » ni « Back to draft ». Un événement en ligne, même le sien, s'affiche en lecture seule pour lui, sans « Save ».

**COL-4 — Toute autre adresse ramène à « Events ».** Un collaborateur connecté qui ouvre une autre adresse du back-office arrive sur « Events », sans message.

**COL-5 — L'admin fait tout.** Il crée, modifie et publie tout événement, quel qu'en soit l'auteur, et gère les collaborateurs. Les comptes existants (Ghya, l'associé) sont admins sans aucun geste.

**COL-6 — Un compte sans rôle n'a aucun droit.** Un compte connecté qui n'est ni admin ni collaborateur actif ne lit et n'écrit rien ; il voit l'écran de connexion. Referme la question ouverte 1 de la [décision d'authentification](../decisions/2026-11-10-authentification.md) : une inscription libre ne donne plus accès à rien.

**COL-7 — Aucun e-mail n'est envoyé.** L'admin transmet le lien lui-même (message, WhatsApp). Comme le lien d'accès d'un partenaire ([PART-7](partenaire.md#part-7)), mais il mène à un vrai compte avec mot de passe.

**COL-8 — Un lien : un usage, 7 jours.** Le lien sert une fois et expire 7 jours après sa création (hypothèse produit). « Invite » à nouveau crée un nouveau lien et rend le précédent inutilisable. Choisir son mot de passe passe l'état à « Active ».

**COL-9 — « Remove access » coupe tout, tout de suite.** Il demande « Remove access? », « <first name> won't be able to sign in anymore. Their events stay. », « Remove access » / « Cancel ». L'effet est immédiat, session ouverte comprise : la requête suivante n'a plus aucun droit. L'état passe à « Access removed ». La personne n'est jamais supprimée ; ses événements restent, avec son prénom en « Created by ».

**COL-10 — Redonner l'accès.** « Invite » sur « Access removed » crée un nouveau lien ; la personne y choisit un nouveau mot de passe et redevient « Active ».

**COL-11 — Ce qui se modifie.** « First name » se modifie toujours ; « Email » tant que l'état n'est pas « Active » (c'est l'identifiant de connexion).

**COL-12 — Un événement naît en brouillon.** Créé par un collaborateur : toujours « Draft ». Créé par un admin : « Draft » aussi, il publie ensuite (hypothèse produit). « Publish » enregistre et met en ligne ; « Back to draft » retire sans enregistrer la saisie en cours, comme un lieu ([VEN-6](venues.md#ven-6)). Les quatre données étant toujours exigées ([EVT-6](events.md#evt-6)), « Publish » n'a pas de cas incomplet.

**COL-13 — Les événements existants sont en ligne.** Au passage à cette version, chaque événement déjà saisi devient « Live », sans auteur (« — » en « Created by ») : rien ne change pour les passes en vente.

**COL-14 — Seul un événement en ligne sort.** Le choix « Selected events » d'un pass ne propose que les événements « Live » ; « All events » ne couvre qu'eux ; le site ne montre qu'eux ([CAT-17](catalogue-passes.md#cat-17)).

**COL-15 — Le formulaire de l'événement ne change pas.** Mêmes quatre champs exigés, dont un lieu existant et l'avantage ([events.md](events.md), bloc 1).

**COL-16 — Interface en anglais.** Les textes entre « » sont les libellés exacts ([VEN-18](venues.md#ven-18)).

## Cas limites
**COL-17 — E-mail déjà pris.** « Save » refuse un e-mail déjà porté par un collaborateur ou un admin : « This email is already used. » sous le champ.

**COL-18 — Lien expiré, déjà utilisé ou remplacé.** L'écran d'arrivée affiche seulement « This link no longer works. Ask for a new one. ». L'état reste « Invited ».

**COL-19 — Mot de passe trop court.** « Join » refuse et marque le champ : « At least 8 characters ».

**COL-20 — Événement repassé en brouillon alors qu'il est dans un pass.** Il reste dans la sélection du pass au back-office, mais le site cesse de le montrer jusqu'à sa remise en ligne.

**COL-21 — Le collaborateur ouvre le brouillon d'un autre.** Lecture seule, sans « Save », comme un événement en ligne.

**COL-22 — Mot de passe oublié.** Pas de parcours : l'admin fait « Remove access » puis « Invite » ([COL-10](#col-10)).

**COL-23 — Échecs.** « Couldn't save. Try again. » dans le panneau, saisie gardée ; jamais le message de la base.

## Fini quand
**COL-24 — Ajouter et inviter.** « Add a collaborator », un prénom, un e-mail, « Save » : la ligne apparaît, « Not invited » ; « Invite » affiche un lien que « Copy link » copie.

**COL-25 — Rejoindre.** Le lien ouvert dans un autre navigateur, un mot de passe, « Join » : la personne arrive sur « Events », la ligne passe « Active » ; le même lien rouvert affiche [COL-18](#col-18).

**COL-26 — Créer en brouillon.** Le collaborateur crée un événement : il apparaît « Draft » ; l'admin voit son prénom en « Created by », le publie, et l'événement devient proposé dans « Selected events ».

**COL-27 — Fermé en base, pas seulement dans le menu.** Un collaborateur qui appelle l'API directement ne lit ni ne modifie partenaires, lieux (au-delà du nom), passes, ventes, artistes, documentation ni collaborateurs ; ne crée pas d'événement en ligne ; ne publie pas ; ne modifie ni un événement en ligne ni le brouillon d'un autre.

**COL-28 — Retirer l'accès.** Après « Remove access », la session ouverte du collaborateur ne lit plus rien, sa connexion est refusée, ses événements restent.

**COL-29 — Rien ne change pour l'existant.** Ghya et l'associé gardent tous leurs droits sans geste ; les événements déjà dans un pass en vente restent visibles sur le site.

**COL-30 — Conforme au Figma.** Les écrans suivent la maquette d'Alex validée par Ghya et l'associé.

## Ouvert pour Ghya
1. **Place dans le menu** (bloc 2) : « Collaborators » sous le séparateur, au-dessus de « Documentation ». D'accord ?
2. **Durée du lien** ([COL-8](#col-8)) : 7 jours, usage unique. D'accord ?
3. **Ce que voit le collaborateur** ([COL-2](#col-2)) : tous les événements, modification de ses seuls brouillons. D'accord ?
4. **L'admin crée aussi en brouillon** ([COL-12](#col-12)) : un geste « Publish » de plus pour l'admin. D'accord ?
5. **Le formulaire va bloquer le terrain** ([COL-15](#col-15)) : un événement dans un lieu absent de « Venues », ou sans avantage pour le pass, ne peut pas être saisi. La refonte de l'objet événement et sa page publique sont une autre tâche : à lancer ?

Tant qu'on y est, non fait : envoi d'e-mail, notification aux admins d'un brouillon à valider, autres droits du collaborateur (lieux, artistes), page publique des événements, mot de passe oublié.

## Détails techniques
*Le choix final appartient à Stéphane.*
- **Constat** : toutes les politiques RLS actuelles sont `to authenticated using (true)` ; tout compte connecté est admin de fait. Cette feature exige de refermer chaque table du back-office (`partners`, `venues`, `passes`, ventes, `artists`, documentation, `profiles`) sur une fonction `security definer` du type `est_admin()`, lue depuis une table que le client ne peut pas écrire (skill `backend-supabase`).
- **Rôle** : colonne ou table de rôles liée à `auth.users`. Migration additive qui marque admin chaque compte existant (Ghya, l'associé) : le code de `main` continue de marcher. Un compte sans ligne n'a aucun droit (COL-6).
- **Collaborateurs** : table propre (prénom, e-mail unique insensible à la casse, état, compte lié nullable, empreinte du jeton, expiration), car la personne existe avant son compte. Le jeton n'est stocké qu'en empreinte.
- **Acceptation du lien** : Edge Function (contexte `service_role`) qui vérifie l'empreinte et l'expiration, crée ou réactive le compte avec le mot de passe, lie le rôle, invalide le jeton. « Remove access » : état retiré, que la fonction de rôle lit à chaque requête (effet immédiat), plus blocage du compte auth par la même voie. Aucun secret dans le dépôt.
- **`events`** : colonnes `etat` (`brouillon` / `en ligne`, défaut `brouillon`) et `auteur_id` (nullable). La migration pose `en ligne` sur les lignes existantes, puis le défaut `brouillon` (COL-13). Politiques : lecture pour admin et collaborateur actif ; ajout par le collaborateur avec `etat = 'brouillon'` et `auteur_id = auth.uid()` ; modification par le collaborateur seulement `using` et `with check` sur ses brouillons, état et auteur inchangés ; admin tout. `passes_en_vente` et la sélection d'un pass ne retiennent que `en ligne` (COL-14).
- **Lieux pour le collaborateur** : nom et identifiant seulement, par une fonction ou une vue dédiée, pas par une politique sur `venues`.
- **Tests de droits** (pgTAP) : un fichier par table touchée, avec un compte collaborateur, un compte retiré et un compte sans rôle.
