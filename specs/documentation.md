---
type: ecran
titre: "Documentation : les pages internes de l'entreprise, au back-office, façon Notion"
statut: à valider
porteur: Quentin
figma: []          # pas de Figma : la référence d'UX est Notion, décision de Ghya du 28/11 ; habillage par le thème du back-office
maj: 2026-11-28
---
*Préfixe des identifiants : `DOC-`. Besoin de Ghya du 28/11 : remplacer le Notion du POC (« La boîte », [projet.md](../projet.md)) par un espace d'écriture dans le back-office, pour l'associé. Écart nommé : la fiche « Admin » de projet.md ne cite pas les documents internes ; c'est un ajout de Ghya. Réécrite le 28/11 : Ghya a écarté le traitement de texte de la première version au profit d'un éditeur à blocs et d'une barre qui se manipulent comme ceux de Notion. Dans l'interface, on dit « page ».*

## Intention
L'associé ouvre « Documentation », range ses pages dans des dossiers et écrit (stratégie d'un partenaire, stratégie des passes, notes d'un événement, résultats) comme dans Notion, sans penser à enregistrer.

## Blocs
1. **La barre de gauche.** En haut, les entrées existantes, inchangées ([CAT-1](catalogue-passes.md#cat-1)). Dessous, un séparateur, puis « Documentation », qui se déplie et se replie.
2. **L'arbre.** Dépliée, « Documentation » montre ses dossiers et ses pages, puis le contenu des dossiers dépliés, en retrait. Un dossier vide, déplié, affiche « Empty folder ». Au survol de « Documentation » : « + », qui propose « New page » et « New folder ». Au survol d'un dossier : « + » (mêmes choix, dans ce dossier) et « ⋯ ». Au survol d'une page : « ⋯ ». « ⋯ » ouvre « Rename », « Duplicate », « Move to », « Delete ». En bas de l'arbre : « Trash ».
3. **La corbeille** (clic sur « Trash »). Titre « Trash ». Une ligne par élément supprimé : son nom, « Restore », « Delete permanently ». Vide : « Trash is empty ».
4. **La page Documentation** (clic sur « Documentation », aucune page ouverte). Titre « Documentation ». Sans page ni dossier : « No pages yet », « New page », « New folder ». Sinon : « Choose a page in the sidebar, or create one. » et les deux mêmes actions.
5. **La page (pleine largeur, barre de gauche gardée).** En haut, l'état de l'enregistrement : « Saving… », « Saved » ou « Couldn't save » avec « Try again ». Dessous, le titre, invite « Untitled », puis les blocs ; une page neuve a un bloc « Text » vide, invite « Type '/' for commands ».
6. **Les poignées d'un bloc.** Au survol d'un bloc, à sa gauche : « + » et une poignée. Clic sur la poignée : « Delete », « Duplicate », « Turn into » (la liste des types).
7. **Le menu « / ».** La liste des types de blocs, filtrée par ce qui est tapé après « / ».
8. **La bulle.** Sur un texte sélectionné : « Bold », « Italic », « Underline », « Strikethrough », « Code », « Link ». « Link » ouvre un champ « Paste a link » et « Apply » ; sur un lien existant : le lien, « Edit » et « Remove link ».

## Règles
**DOC-1 — Back-office seulement.** Documentation n'est accessible qu'aux comptes connectés du back-office. Ni le site public, ni le lien d'accès d'un partenaire ([PART-7](partenaire.md#part-7)), ni un visiteur sans session ne lisent un dossier, une page ou la corbeille, pas même un titre.

**DOC-2 — Ce ne sont pas les specs.** Documentation porte les pages qui font vivre l'entreprise, écrites dans l'app. Les specs produit restent dans le dépôt ; aucune page n'y est lue ni écrite.

**DOC-3 — La barre du haut ne bouge pas.** Les six entrées existantes gardent leur ordre, leurs libellés et leurs adresses. Le séparateur et « Documentation » s'ajoutent dessous.

**DOC-4 — Un arbre, une racine.** « Documentation » est la racine. Une page ou un dossier se crée à la racine ou dans un dossier, par le « + » de l'endroit choisi. Les dossiers s'imbriquent sans limite de profondeur. Une page est toujours dans un seul dossier, ou à la racine ; une page ne contient pas de page.

**DOC-5 — Ordre de l'arbre.** À chaque niveau : les dossiers d'abord, puis les pages ; dans chaque groupe, par nom, de A à Z, sans tenir compte des majuscules ni des accents. Une page sans titre se range sous « Untitled ».

**DOC-7 — Créer une page.** « New page » crée tout de suite une page sans titre à l'endroit choisi, déplie son dossier, l'ouvre et place la saisie dans le titre.

**DOC-8 — Créer et renommer.** « New folder » ajoute un dossier dont le nom est à saisir, prérempli « New folder » et sélectionné ; Entrée ou un clic ailleurs valide. « Rename » rend modifiable, de la même façon, le nom d'un dossier ou le titre d'une page ; Échap annule.

**DOC-11 — Coller depuis ailleurs.** Un contenu collé (Google Docs, Notion, une page web, un e-mail) garde ce que les blocs et la bulle permettent ([DOC-33](#doc-33), [DOC-37](#doc-37)) et perd le reste : une image disparaît, un tableau devient du texte, ligne par ligne.

**DOC-12 — Les liens s'ouvrent ailleurs.** Un lien s'ouvre dans un nouvel onglet. Un lien saisi sans `http://` ni `https://` reçoit `https://`.

**DOC-13 — Enregistrement automatique.** Titre et blocs (contenu, type, ordre, cases cochées) s'enregistrent seuls, peu après une pause et à la sortie de la page ; pas de bouton « Save ». L'état est toujours visible : « Saving… » pendant l'envoi, « Saved » une fois en base, « Couldn't save » en cas d'échec.

**DOC-14 — Chaque page a son adresse.** Une page s'ouvre à une adresse du back-office qu'un associé peut envoyer à l'autre. Ouverte par son adresse, ses dossiers se déplient dans l'arbre et elle y est marquée comme ouverte.

**DOC-15 — Interface en anglais.** Comme le reste du back-office : les textes entre « » sont les libellés exacts, sous réserve de [DOC-58](#doc-58).

**DOC-32 — Une page : un titre, puis des blocs.** Le nom d'une page dans l'arbre est son titre. Le corps est une suite de blocs, chacun d'un seul type ; rien d'autre n'est saisi.

**DOC-33 — Les types de blocs.** « Text », « Heading 1 », « Heading 2 », « Heading 3 », « Bulleted list », « Numbered list », « To-do list », « Quote », « Divider ». Une case de « To-do list » se coche et se décoche d'un clic.

**DOC-34 — Insérer un bloc.** « + » insère un bloc vide sous celui survolé et y ouvre le menu « / ». Taper « / » dans un bloc ouvre le même menu ; Entrée ou un clic choisit le type, Échap ferme le menu en laissant le texte tapé.

**DOC-35 — La poignée.** Glisser la poignée déplace le bloc dans la page, à l'endroit marqué pendant le glisser. « Delete » retire le bloc, « Duplicate » le copie dessous, « Turn into » change son type en gardant son texte (un « Divider » n'en a pas).

**DOC-36 — Raccourcis markdown.** En début de bloc, suivis d'une espace : « # », « ## », « ### » donnent « Heading 1 », « Heading 2 », « Heading 3 » ; « - » une « Bulleted list » ; « 1. » une « Numbered list » ; « [] » une « To-do list » ; « > » une « Quote ». Rien d'autre n'exige de syntaxe.

**DOC-37 — La bulle.** Gras, italique, souligné, barré, code et lien s'appliquent au texte sélectionné par la bulle, ou par les raccourcis clavier usuels du gras, de l'italique et du souligné.

**DOC-38 — Dupliquer.** « Duplicate » copie la page, ou le dossier avec tout son contenu, au même endroit, sous le nom suivi de « (copy) ». La copie ne s'ouvre pas.

**DOC-39 — Déplacer.** « Move to » propose « Documentation » (la racine) et les dossiers de l'arbre ; le choix y déplace la page ou le dossier, avec son contenu. L'endroit actuel, le dossier lui-même et ses sous-dossiers ne sont pas proposés. Le glisser-déposer dans l'arbre n'existe pas dans cette version.

**DOC-40 — Supprimer, c'est mettre à la corbeille.** « Delete » envoie aussitôt la page, ou le dossier avec tout son contenu, dans « Trash », sans confirmation : il quitte l'arbre. Le dossier y figure en une seule ligne ; son contenu ne se restaure qu'avec lui.

**DOC-41 — Restaurer.** « Restore » remet l'élément, avec son contenu, dans le dossier d'où il a été supprimé.

**DOC-42 — Supprimer définitivement.** « Delete permanently » demande « Delete permanently? », « This can't be undone. », « Delete » / « Cancel ». « Delete » efface l'élément et tout son contenu.

**DOC-43 — Hors de cette version.** Image (demande du stockage), bases de données, tableaux, kanban, commentaires, édition simultanée en temps réel, recherche, historique des versions, partage, export, mobile.

## Cas limites
**DOC-16 — Échec d'enregistrement.** « Couldn't save » et « Try again » s'affichent ; la page reste intacte à l'écran et la saisie continue. Nouvelle tentative à la prochaine modification ou par « Try again ». Jamais le message de la base.

**DOC-17 — Quitter avant l'enregistrement.** Si la dernière modification n'est pas « Saved », un clic dans la barre de gauche demande « Leave without saving? », « Leave » / « Stay », comme [VEN-26](venues.md#ven-26) ; fermer ou recharger l'onglet, la confirmation du navigateur.

**DOC-18 — Deux personnes sur la même page : le dernier enregistrement gagne.** Pas d'édition simultanée ni d'alerte. Quand l'un enregistre après l'autre, sa version remplace entièrement celle de l'autre, qui ne voit rien changer à l'écran et découvre la version gagnante en rouvrant la page.

**DOC-19 — Session expirée pendant l'écriture.** L'enregistrement échoue comme en DOC-16 ; le contenu reste à l'écran le temps de le copier.

**DOC-20 — Titre ou nom vide.** Une page sans titre s'affiche « Untitled » et s'enregistre quand même. Un nom de dossier vidé reprend son nom précédent (« New folder » à la création).

**DOC-21 — Noms en double.** Deux pages ou deux dossiers peuvent porter le même nom, même côte à côte, y compris après « Duplicate » répété.

**DOC-22 — Page inconnue.** Une adresse de page qui n'existe pas (ou plus) affiche « This page doesn't exist. » et le lien « Back to Documentation ».

**DOC-23 — Échec de lecture.** Si l'arbre ne se charge pas, la barre affiche sous « Documentation » : « Couldn't load pages. Reload to try again. » ; les entrées du haut restent utilisables. Une page ou la corbeille qui ne se charge pas affiche le même message à sa place.

**DOC-44 — Supprimer la page ouverte.** Elle part à la corbeille et la page Documentation s'affiche.

**DOC-45 — Restaurer sans son dossier.** Si le dossier d'origine n'est plus dans l'arbre (à la corbeille ou effacé), l'élément revient à la racine, « Documentation ».

**DOC-46 — Une page de la corbeille ouverte par son adresse.** Elle s'affiche sans pouvoir être modifiée, sous « This page is in Trash. » et « Restore ».

**DOC-47 — L'autre associé supprime la page que j'écris.** Mise à la corbeille : mes enregistrements continuent, elle se restaure avec. Effacée définitivement : « Couldn't save », comme en DOC-16.

## Fini quand
**DOC-24 — La barre est en deux.** Les six entrées du haut sont identiques à avant ; un séparateur les sépare de « Documentation », seule entrée du bas, qui se déplie et se replie.

**DOC-25 — L'arbre se construit.** Par les « + », créer à la racine un dossier « Partners », dedans un dossier « Mango Bar », dedans une page : l'arbre montre ces trois niveaux, et la page s'ouvre à son adresse depuis un autre onglet.

**DOC-26 — L'arbre se trie.** Dans un même dossier, les pages « b », « A » et le dossier « Z » s'affichent « Z », « A », « b » ; renommer « Z » en « 0 » le garde en tête.

**DOC-28 — L'échec se voit et ne perd rien.** Réseau coupé pendant la frappe : « Couldn't save » s'affiche, le contenu reste ; réseau rétabli, « Try again » mène à « Saved » et le rechargement montre tout.

**DOC-29 — Le collage est nettoyé.** Une page web avec image et tableau, collée : l'image est absente, le tableau est du texte, gras et liens sont gardés.

**DOC-30 — Rien ne sort.** Sans session, ni le site ni l'API ne rendent un titre, un bloc, un nom de dossier ou le contenu de la corbeille ; le lien d'accès d'un partenaire non plus.

**DOC-31 — Le dernier gagne.** La même page ouverte dans deux sessions, modifiée dans l'une puis dans l'autre : rouverte, elle porte la seconde version, entière.

**DOC-48 — Renommer.** « Rename » sur un dossier puis sur une page : l'arbre et le titre de la page montrent les nouveaux noms après rechargement ; Échap pendant la saisie garde l'ancien.

**DOC-49 — Déplacer.** « Move to » envoie « Mango Bar » (avec sa page) à la racine, puis le remet dans « Partners » ; « Mango Bar » ne se propose pas lui-même.

**DOC-50 — Dupliquer.** « Duplicate » sur « Partners » donne « Partners (copy) » avec « Mango Bar » et sa page, contenu identique ; modifier la copie ne touche pas l'original.

**DOC-51 — Corbeille aller-retour.** « Delete » sur « Partners » : il quitte l'arbre et apparaît seul dans « Trash » ; « Restore » le remet à sa place avec son contenu intact.

**DOC-52 — Restaurer sans son dossier.** Supprimer une page de « Mango Bar », puis « Mango Bar » : restaurer la page seule la met à la racine.

**DOC-53 — Effacer.** « Delete permanently », « Cancel » : rien ne change ; « Delete » : l'élément quitte « Trash », son adresse affiche « This page doesn't exist. ».

**DOC-54 — Chaque type se crée de trois façons.** Les neuf types de DOC-33 s'obtiennent par le menu « / », par « + » et par « Turn into » ; les sept raccourcis de DOC-36 donnent le bon type.

**DOC-55 — La poignée.** Glisser un bloc du bas en haut de la page, en dupliquer un, en supprimer un : après « Saved » et un rechargement, l'ordre et le contenu sont ceux laissés.

**DOC-56 — L'écriture tient.** Un titre, des blocs de chaque type, une case cochée, du texte gras, italique, souligné, barré, en code et un lien, sans bouton « Save » : après « Saved » et un rechargement, tout est là.

## Ouvert pour Ghya
1. Corbeille : on garde sans limite de durée (hypothèse de cette version) ou on vide automatiquement après N jours ?
2. Sous-pages : Notion range une page dans une page ; ici seuls les dossiers contiennent ([DOC-4](#doc-4)). À garder ainsi ?
3. Future entrée « Specifications » sous le séparateur, qui afficherait en lecture seule les specs du dépôt : notée, pas faite.

## Détails techniques
- **Règles écartées le 28/11 par Ghya (éditeur à blocs)** : ~~DOC-6~~ titre et corps, remplacée par DOC-32 · ~~DOC-9~~ texte riche par barre d'outils, remplacée par DOC-33 à DOC-37 · ~~DOC-10~~ rien d'autre dans le corps (le « / » y était exclu), remplacée par DOC-43 · ~~DOC-27~~ l'écriture tient (barre d'outils), remplacée par DOC-56.
- **DOC-57 — Librairie d'éditeur à blocs.** Existante et gratuite, choix de Stéphane ; candidate vérifiée par Richard : BlockNote, cœur sous MPL-2.0, sans ses paquets « XL » (GPL ou payants).
- **DOC-58 — La librairie prévaut sur le détail.** Quand les libellés ou le comportement fin des menus de blocs, de la poignée, du « / » ou de la bulle diffèrent de la spec, on garde ceux de la librairie et l'écart se signale dans la PR ; il ne se recode pas.
- **Pas de Figma** : Stéphane code dans la coque et le thème existants du back-office ; Ghya juge sur l'aperçu.
- **Libre à Stéphane** : le format de stockage des blocs (celui de la librairie), le schéma (dossiers, pages, corbeille), le délai de l'enregistrement automatique, le nommage.
- **Migration additive** (CLAUDE.md, une seule base) : nouvelles tables seulement ; compatible avec le code de `main`.
- **RLS** selon [la décision d'authentification](../decisions/2026-11-10-authentification.md) : `authenticated` lit, crée, modifie et efface (DOC-42) ; rien pour `anon`. Si un rôle `partner` apparaît (projet.md), ces politiques se restreindront aux admins.
- Contenu assaini à l'enregistrement autant qu'à l'affichage : seul ce que DOC-33 et DOC-37 permettent est gardé (DOC-11), aucun script.
- **Seed** : quelques dossiers et pages factices, aucun contenu réel de l'entreprise.
