---
type: flux
titre: "Proposition d'événement (temps 2) : cadrage des statuts et de l'événement-article"
statut: brouillon
porteur: Quentin
figma: []
maj: 2026-12-15
---
*Préfixe des identifiants : `PROP-`. Cadrage tranché par Ghya le 15/12 : le temps 2 de [Collaborateurs](collaborateurs.md), qui porte le collaborateur et ses droits (temps 1). Cette spec est un **cadrage court** : intention, statuts, règles tranchées, questions. Elle sera détaillée dans sa propre tâche ; l'éditeur de l'événement et sa page publique auront chacun la leur. Touche [Événements](events.md), [Lieux](venues.md), [Catalogue des passes](catalogue-passes.md).*

## Intention
Un collaborateur de terrain propose un événement ; les admins le retiennent ou non, en écrivent l'article, le relisent sous sa forme finale, puis le mettent en ligne quand l'organisateur et l'administratif le permettent.

## Blocs
1. **Les cinq statuts d'un événement.** Tranchés par Ghya le 15/12.

| Statut | Sens | Posé par |
|---|---|---|
| « Proposed » | le collaborateur a soumis une proposition | le collaborateur |
| « In progress » | proposition retenue, les admins écrivent l'article | un admin |
| « Ready » | article fini, relu sous sa forme finale, pas publié | un admin |
| « Live » | visible sur le site | un admin |
| « Declined » | proposition non retenue | un admin |

2. **La vue du collaborateur sur la page « Events »** (même page que l'admin, ouverte vide au temps 1, [collaborateurs.md](collaborateurs.md), bloc 6). Elle porte la proposition et la liste de ses propres propositions avec leur statut. Contenu à détailler.
3. **L'événement-article (back-office, admin).** Comme un lieu : titre, lieu, prix, histoire, photos, page publique. Son éditeur ressemble fortement à celui des lieux ([venues.md](venues.md)). Détaillé dans sa propre tâche.

## Règles
**PROP-1 — Deux temps.** Temps 1 : le collaborateur, la gestion des droits, l'authentification du back-office ([collaborateurs.md](collaborateurs.md)). Temps 2 : les statuts de l'événement et la proposition (cette spec). Tranché par Ghya le 15/12.

**PROP-2 — Cinq statuts, pas d'autre.** Un événement est « Proposed », « In progress », « Ready », « Live » ou « Declined » (bloc 1). Remplace l'état Draft / Live du 11/12 ([COL-12](collaborateurs.md#col-12)). Tranché par Ghya le 15/12.

**PROP-3 — Qui pose quoi.** Seul le collaborateur pose « Proposed » ; tous les autres statuts sont posés par un admin. Conséquence : un événement créé par un admin ne passe pas par « Proposed » ; il naît « In progress » (hypothèse produit, conséquence directe de la règle). Tranché par Ghya le 15/12.

**PROP-4 — « Ready » et « Live » sont deux décisions.** Un article fini attend en « Ready » tant que la mise en ligne n'est pas décidée (accord de l'organisateur, raison administrative). Seul un événement « Live » est visible sur le site. Tranché par Ghya le 15/12. Ce qu'un pass peut contenir avant « Live » est à détailler (avant le 15/12 : seul l'en ligne entrait dans un pass, [COL-14](collaborateurs.md#col-14), barrée).

**PROP-5 — Le collaborateur ne voit que les siennes.** Sur sa page, il voit ses propres propositions et leur statut, jamais celles des autres. La proposition est légère : un nom, une date, un lieu en texte libre, quelques lignes. Il ne touche jamais à l'éditeur de l'article. Hypothèse produit de Richard (question 1).

**PROP-6 — L'événement devient un article.** Titre, lieu, prix, histoire, photos, page publique, comme un lieu ; éditeur proche de celui des lieux. Tranché par Ghya le 15/12. Écarts avec [events.md](events.md) à résoudre dans la tâche détaillée : [EVT-1](events.md#evt-1) excluait tout prix de billet, [EVT-4](events.md#evt-4) toute page publique, et l'événement minimal n'avait ni histoire ni photo.

**PROP-7 — Interface en anglais.** Les textes entre « » sont les libellés exacts ([VEN-18](venues.md#ven-18)).

## Cas limites
**PROP-8 — Proposition non retenue.** « Declined » est posé par un admin ; l'événement n'est pas supprimé ([EVT-7](events.md#evt-7)) et le collaborateur voit ce statut sur sa page (PROP-5). Revenir de « Declined » : à détailler.

**PROP-9 — Retour en arrière.** Le chemin décrit va de « Proposed » à « Live » ; repasser de « Live » à « Ready » (retrait du site) ou de « Ready » à « In progress » est à détailler dans la tâche, sur le modèle de « Back to draft » d'un lieu ([VEN-6](venues.md#ven-6)).

**PROP-10 — Collaborateur retiré.** Ses propositions restent, avec leur statut ([COL-9](collaborateurs.md#col-9)).

## Fini quand
**PROP-11 — Proposer.** Un collaborateur soumet une proposition depuis sa page : elle y apparaît « Proposed », un admin la voit, un autre collaborateur ne la voit pas.

**PROP-12 — Chaque statut par le bon rôle, en base.** Un collaborateur ne pose que « Proposed », sur sa propre proposition ; l'API lui refuse tout autre statut.

**PROP-13 — Seul « Live » sort.** Un événement « Ready » n'est visible nulle part sur le site ; le passer « Live » le rend visible sans redéploiement.

*Critères à compléter par la spec détaillée.*

## Ouvert pour Ghya
1. **La proposition** ([PROP-5](#prop-5)) : légère (nom, date, lieu en texte libre, quelques lignes), le collaborateur ne voit que les siennes. Et un événement peut-il se tenir dans un lieu absent de « Venues » ?
2. **Les événements existants** : saisis sans statut et déjà liés à des passes en vente. Je propose « Live » pour ceux d'un pass en vente, « Ready » pour les autres. D'accord ?
3. **Le pass avant « Live »** ([PROP-4](#prop-4)) : un événement « Ready » peut-il entrer dans un pass encore en brouillon ?

Tant qu'on y est, non fait : notification d'une nouvelle proposition, commentaire de l'admin au refus, artistes de la soirée.

## Détails techniques
*Le choix final appartient à Stéphane, dans la tâche détaillée.*
- **`events`** : colonne de statut (cinq valeurs) et auteur nullable, en migration additive compatible avec `main` ; valeur posée sur les lignes existantes selon la réponse à la question 2, avant tout défaut.
- **RLS** : le collaborateur insère avec le statut « Proposed » et lui-même pour auteur, ne lit que ses lignes et seulement les colonnes de la proposition ; tout changement de statut par l'admin seulement (`with check`). `anon` ne lit que « Live » ([CAT-31](catalogue-passes.md#cat-31) à revoir).
- **Lieu en texte libre** (si la question 1 le confirme) : champ distinct de la clé vers `venues`, que l'admin résout en passant « In progress ».
