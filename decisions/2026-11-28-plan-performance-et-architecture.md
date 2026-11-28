---
statut: décidée par Ghya le 2026-11-29
auteur: Richard
date: 2026-11-28
---
# Plan performance et architecture : six lots avant d'empiler le reste

## Problème
Ghya veut des bases rapides maintenant, pas plus tard : au back-office, un clic doit produire un
effet visible tout de suite, squelette si les données arrivent après. Revue du code de `staging`
(a2eb13d), build local, doc de Next 16.4.3 (`node_modules/next/dist/docs`), plan de Thija du 19/11.
- **Back-office** : 4 allers-retours Supabase en série par navigation (proxy `getUser`, page
  `getUser`, `profiles`, données) ; coque rendue par chaque écran, pas par un layout ; aucun
  `loading.tsx` ni `<Suspense>` ; 11 routes `ƒ` en `force-dynamic` : le préchargement des liens ne
  ramène rien, le clic attend le serveur sans rien montrer. Chaque écriture relit toute la page.
- **Site** : 5 routes `ƒ` relues en base à chaque visiteur ; photos servies telles qu'envoyées
  (`<img>`, ni redimension ni format moderne) ; polices par `<link>` Google, bloquant.
- **Hébergement** : base à Singapour (`ap-southeast-1`), aucune région de fonction dans le dépôt
  (défaut Vercel : Washington). Aucun `error.tsx`, aucun test d'interface.
- Sain, à garder : TypeScript strict, RLS testé (pgTAP) en CI, migrations rejouées, index sur les
  clés étrangères, fiche du lieu partagée site/back-office, requêtes de page déjà en parallèle.

## Options
- Corriger écran par écran au fil des tâches : rien à planifier, mais chaque nouvel écran recopie
  le défaut (c'est ce qui s'est passé de Partners à Passes).
- Passer le back-office en lectures côté navigateur (TanStack Query, comme Thija) : retour sur une
  page instantané avec données, mais deux modèles de données dans le dépôt et 7 écrans à réécrire.
- **Garder le rendu serveur et adopter Instant Navigations de Next** (`cacheComponents`,
  `partialPrefetching`, coque de route + `<Suspense>`) : le moins de code changé, voie officielle.

## Décision
Proposée par Richard, validée par Ghya le 29/11 (« fais dans l'ordre »). Un lot = une PR = un
passage sur staging. Lots 0 et 1 livrés le 29/11.
0. **Filet et réglages.** Région `sin1` (`vercel.json` des deux apps). Tests Playwright `instant()`
   de la navigation du menu, rouges d'abord : la CI garde ensuite le résultat.
1. **Navigation instantanée du back-office.** Coque dans un layout, montée une fois ; chaque page =
   en-tête statique + tableau derrière `<Suspense>` avec squelette ; `cacheComponents` et
   `partialPrefetching` ; session lue une fois par requête (`getClaims`, vérification locale : le
   projet signe en ES256) ; entrée de menu active dès l'appui. Leçon de Thija : si la coque n'est
   pas encore préchargée, l'app affiche elle-même le squelette (repli à 80 ms).
2. **Écritures immédiates.** Affichage optimiste, retour arrière et message si refus, bouton en
   cours ; on relit la donnée touchée, plus la page entière.
3. **Données du back-office.** Colonnes nommées (9 `select("*")`), listes de référence (partenaires,
   lieux) mises en cache avec étiquette et invalidées par l'écriture. Jugé sur mesure après le lot 1.
4. **Site public.** Lectures en cache, invalidées quand le back-office publie ; photos réduites à
   l'envoi et servies à la taille de l'écran ; polices hébergées dans le dépôt.
5. **Garde-fous.** `error.tsx` et page introuvable par app, React Compiler, règle ESLint qui
   interdit `next/link` et `router.push` hors du lien de navigation commun.

## Ce qu'on ne fait pas
Quitter Next ou Supabase ; base de staging séparée (décision du 09/11) ; pagination de Sales et
recherche (pas le volume) ; service worker et hors-ligne (utile à Thija, pas à un outil de bureau).

## Ouvert pour Ghya
1. Lot 4 : un lieu publié apparaît sur le site au prochain affichage (VEN-29, CAT-19). Avec un cache,
   soit jusqu'à 60 s de délai, soit une invalidation à la publication (un secret Vercel à poser).
2. Squelettes de tableau : un seul squelette générique dessiné par Alex, ou déduit des écrans ?
3. Droits : toute session vaut admin (`to authenticated using (true)`). À confirmer que
   l'inscription est fermée dans Supabase Auth ; je ne vois pas ce projet depuis mon connecteur.
