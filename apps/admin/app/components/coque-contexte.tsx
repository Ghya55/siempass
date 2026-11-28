"use client";

import { usePathname, useRouter } from "next/navigation";
import { createContext, Suspense, useCallback, useContext, useEffect, useMemo, useState, type FC, type ReactNode } from "react";

/**
 * Une sortie retenue par un écran qui a des modifications non enregistrées (éditeur d'un lieu,
 * VEN-26 ; page de Documentation) : la barre latérale lui remet la sortie au lieu de l'exécuter.
 */
export type DemanderSortie = ((sortir: () => void) => void) | undefined;

type NavigationAnnoncee = {
  /** Le chemin visé par le dernier appui. */
  readonly vers: string;
  /** Le chemin affiché au moment de l'appui : tant qu'il n'a pas changé, la navigation est en cours. */
  readonly depuis: string;
};

type Coque = {
  readonly demanderSortie: DemanderSortie;
  readonly retenirLesSorties: (demander: DemanderSortie) => void;
  /** Le chemin d'une navigation en cours, ou `null`. */
  readonly cheminVise: string | null;
  /** À appeler à l'appui, avant la navigation : le menu et le contenu réagissent tout de suite. */
  readonly annoncer: (vers: string) => void;
};

const CoqueContexte = createContext<Coque | null>(null);

/* Une navigation qui n'aboutit pas (réseau coupé) ne laisse pas le squelette indéfiniment. */
const ABANDON_APRES_MS = 15_000;

/**
 * L'état que la coque partage avec les écrans, depuis qu'elle vit dans le layout et n'est plus
 * rendue par chacun d'eux (decisions/2026-11-28-plan-performance-et-architecture.md, lot 1).
 */
export const CoqueProvider: FC<{ children: ReactNode }> = ({ children }) => {
  /* Le chemin affiché, tel que `SuiviDuChemin` le rapporte ; `null` avant le premier rendu dans le
     navigateur. */
  const [chemin, setChemin] = useState<string | null>(null);
  const [demanderSortie, setDemanderSortie] = useState<DemanderSortie>(undefined);
  const [annoncee, setAnnoncee] = useState<NavigationAnnoncee | null>(null);

  /* En cours tant que l'adresse affichée est encore celle de l'appui. Dérivé, sans effet : la
     page arrivée, la navigation est finie d'elle-même. */
  const enCours = annoncee !== null && annoncee.depuis === chemin && annoncee.vers !== chemin;

  useEffect(() => {
    if (!enCours) {
      return;
    }
    const abandon = window.setTimeout(() => {
      setAnnoncee(null);
    }, ABANDON_APRES_MS);

    return () => {
      window.clearTimeout(abandon);
    };
  }, [enCours, annoncee]);

  const retenirLesSorties = useCallback((demander: DemanderSortie) => {
    /* Forme fonctionnelle : la valeur à ranger est elle-même une fonction. */
    setDemanderSortie(() => demander);
  }, []);

  /* Appelée dans un gestionnaire d'appui, donc dans le navigateur : l'adresse se lit sur place. */
  const annoncer = useCallback((vers: string) => {
    setAnnoncee({ vers: cheminSeul(vers), depuis: window.location.pathname });
  }, []);

  const coque = useMemo<Coque>(
    () => ({ demanderSortie, retenirLesSorties, cheminVise: enCours ? annoncee.vers : null, annoncer }),
    [demanderSortie, retenirLesSorties, enCours, annoncee, annoncer],
  );

  return (
    <CoqueContexte.Provider value={coque}>
      {/* `usePathname` dépend de l'adresse : sur une route à paramètre, il ne peut pas faire partie
          de la coque préchargée. Isolé ici derrière `<Suspense>`, il n'en retient rien. */}
      <Suspense fallback={null}>
        <SuiviDuChemin rapporter={setChemin} />
      </Suspense>
      {children}
    </CoqueContexte.Provider>
  );
};

const SuiviDuChemin: FC<{ rapporter: (chemin: string) => void }> = ({ rapporter }) => {
  const chemin = usePathname();

  useEffect(() => {
    rapporter(chemin);
  }, [chemin, rapporter]);

  return null;
};

/* Hors de la coque, rien à retenir ni à annoncer. Ce cas existe : Next pré-rend chaque segment de
   route à part pour en faire la coque préchargée, donc une page sans le layout qui porte le
   contexte. Le pré-rendu n'appelle aucune de ces fonctions ; le navigateur, lui, a la coque. */
const HORS_COQUE: Coque = {
  demanderSortie: undefined,
  retenirLesSorties: () => undefined,
  cheminVise: null,
  annoncer: () => undefined,
};

export function useCoque(): Coque {
  return useContext(CoqueContexte) ?? HORS_COQUE;
}

/**
 * La navigation des écrans connectés : annonce l'appui (menu actif, squelette), puis navigue.
 * À utiliser à la place de `router.push` partout sous la coque.
 */
export function useNaviguer(): (vers: string) => void {
  const router = useRouter();
  const { annoncer } = useCoque();

  return useCallback(
    (vers: string) => {
      annoncer(vers);
      router.push(vers);
    },
    [annoncer, router],
  );
}

function cheminSeul(adresse: string): string {
  const fin = adresse.search(/[?#]/);

  return fin === -1 ? adresse : adresse.slice(0, fin);
}
