---
name: figma-bibliotheque
description: Organisation du fichier Figma de SiemPass (pages, variables, composants, écrans, essais) et pièges connus du serveur MCP Figma. À charger par Alex avant toute action dans Figma, et par quiconque doit vérifier qu'un composant ou un écran existe.
---
# Le fichier Figma

## Organisation
| Page | Contenu |
|---|---|
| `00 · Fondations` | Variables, styles de texte, grilles, icônes |
| `01 · Composants · Site` | Composants du site public |
| `02 · Composants · Back-office` | Section `v3 · Thème · Back-office` : les composants officiels du back-office. Section `Partenaire · mobile (marque du site)` : scanner et fiche /p, écrans mobiles vus par les partenaires, aux couleurs du site ; jamais pour un écran du back-office |
| `10+ · Site · <Feature>` | Écrans du site, une page par grosse feature (`10 · Site · Lieux`) |
| `49 · BO · Connexion` | Écran de connexion (hors coque) |
| `50+ · BO · <Feature>` | Écrans du back-office, tous en v3 : `50` Partenaires (et, en bas de page, le scanner et la fiche /p), `51` Venues, `52` Events, `53` Passes, `54` Sales, `55` Documentation, `56` Artists |
| `90 · Essais` | Essais visuels, un cadre par essai, jamais de vrai composant |
| `99 · Archive` | Versions remplacées (`· v1`), écrans et composants, marquées, jamais supprimées |
Des composants partagés par les deux produits (boutons de base, champs) vivent dans `01` et sont réutilisés dans `02`.
Un seul nom existe encore deux fois dans `02` : `DetailItem` (v3, et celui de la fiche /p dans la section mobile). Une modale = `DialogOverlay` + `Dialog` par-dessus l'écran ; un panneau = `SidePanel` dans le slot `panel`, une seule action principale par panneau.
Un écran du back-office = un cadre 1440 contenant une instance `AdminShell` ; la page va dans le slot `content`, un panneau latéral dans le slot `panel` (`hasPanel`). L'entrée active du menu se règle sur l'`AdminSidebar` imbriqué.

## Variables
- Trois collections : **Primitives** (`gray/50`, `blue/600`, `space/4`), **Tokens** (site public : `color/text/muted`, `space/inset/md`, `radius/control`) et **Thème · Back-office** (modes `clair` et `sombre`). Les composants n'utilisent jamais de primitive.
- Le back-office n'utilise que `Thème · Back-office` : `shell/…`, `surface/…`, `border/…`, `text/…`, `accent/…`, `status/<ton>-bg` et `-text` (success, neutral, danger, warning), `focus/…`, `shadow/…`, `radius/…`, `theme/is-light`, `theme/is-dark`. Valeurs brutes, sans alias vers Primitives.
- Les deux collections ont des noms en commun avec des valeurs différentes (`radius/control`, `radius/card`) : elles ne se mélangent jamais. Seule exception : l'écran du site dans `PreviewFrame` garde les Tokens.
- Clair et sombre : le sombre est un duplicata du cadre dont seul le mode change. Aucune couleur en dur, jamais de mode explicite posé sur un composant. Un écran principal se livre dans les deux modes.
- Une variable = une variable CSS du même nom (`shell/bg` → `--shell-bg`, dans `packages/tokens/back-office.css` ; les Tokens du site dans `tokens.css`) : **renommer une variable, c'est casser le code**. On ajoute, on ne renomme pas. Tout renommage figure en gras dans la description de PR.
- Une variable ajoutée doit être liée à au moins un calque d'un écran : sinon `get_variable_defs` ne la renvoie pas et le code ne peut pas la lire.

## Composants
- `PascalCase` pour les composants, `camelCase` pour les propriétés : ce sont des props.
- Variant → apparence ou état (`size`, `tone`, `state`) · Boolean → présence (`hasIcon`) · Text → contenu (`label`) · Instance swap → emplacement (`icon`).
- Ce qui varie par état est une **variante**, pas un booléen. Un jeu de variantes ne devient jamais un composant simple. Une extension garde des valeurs par défaut égales au rendu actuel.
- Un changement de structure se teste sur un clone, avec un texte long.

## Écrans
- `NN · <nom>`, sous-écran `NN.n`, état ` · <état>` (`50 · Partenaires · panneau ouvert`). Une version remplacée devient `v1`, marquée, déplacée en `99 · Archive`.
- Un écran n'est fait que d'instances. Pas de prototype : comportement décrit en une ligne à côté du cadre.
- Contenus fictifs réalistes (noms de lieux inventés, vraies longueurs de texte) : l'associé doit comprendre l'écran sans explication.

## Serveur MCP Figma : pièges connus
- Charger `figma-use` avant `use_figma`. Vérifier chaque écriture par `get_screenshot` : les écritures mettent du temps à atteindre un canvas déjà ouvert ; Ghya recharge le fichier avant de juger.
- `search_design_system` renvoie surtout des bibliothèques tierces : `get_metadata` sur le fichier, avec un id de page (sans nœud, juste après une création, la liste des pages est périmée).
- Régler une propriété d'échange d'icône sur sa valeur par défaut fait perdre la couleur de l'icône (la relier après). Une propriété texte ne se lie pas à un calque placé dans le slot d'une instance imbriquée. Un script `use_figma` qui échoue est annulé en entier. Les calques masqués d'une instance ne se trouvent qu'avec `figma.skipInvisibleInstanceChildren = false`.
- `get_variable_defs` ne lit pas toujours les primitives. Une variante clonée perd ses liens de propriétés (à rebrancher). Une instance dont la largeur est liée à une variable reste figée même en « Fill » : délier.
- Deux enfants FILL côte à côte ne se partagent la largeur que si aucun n'a un contenu plus large que sa part : cadre FILL sans padding autour. Un calque texte n'accepte pas de hauteur minimale : l'envelopper.
- Le défilement (sticky) n'est pas exposé par l'API : réglage manuel par Ghya, sur consigne précise.
- L'envoi d'images et `download_assets` peuvent être refusés (403) : placeholder, dépôt manuel par Ghya. **Pas pour les vecteurs** : un SVG s'exporte par `use_figma` avec `exportAsync({ format: "SVG_STRING" })` (voir `figma-vers-code`).
- Les icônes sont celles de **Lucide** (lucide.dev) : un composant `icon/<nom lucide>` dans la frame `Icons` (`00 · Fondations`), gabarit 24, trait 2. Pas d'icône dessinée à la main ni sur place dans un composant ; le code utilise `lucide-react` sous le même nom.
