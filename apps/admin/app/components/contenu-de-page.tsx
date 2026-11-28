"use client";

import { useEffect, useState, type FC, type ReactNode } from "react";
import { useCoque } from "./coque-contexte";
import { RouteSkeleton } from "./squelettes";

/* Une page déjà préchargée arrive avant : pas de squelette qui clignote (mesuré sur Thija,
   lots 0 et 1 du 19/11). */
const DELAI_DU_SQUELETTE_MS = 80;

/**
 * Le contenu de la coque. En temps normal, la page. Si une navigation annoncée n'a toujours pas
 * affiché sa page après 80 ms (coque de route pas encore préchargée, réseau lent), la coque
 * affiche elle-même le squelette de la destination : un appui ne reste jamais sans effet.
 */
export const ContenuDePage: FC<{ children: ReactNode }> = ({ children }) => {
  const { cheminVise } = useCoque();
  const [cheminEnRetard, setCheminEnRetard] = useState<string | null>(null);

  useEffect(() => {
    if (cheminVise === null) {
      return;
    }
    const retard = window.setTimeout(() => {
      setCheminEnRetard(cheminVise);
    }, DELAI_DU_SQUELETTE_MS);

    return () => {
      window.clearTimeout(retard);
      setCheminEnRetard(null);
    };
  }, [cheminVise]);

  return cheminVise !== null && cheminEnRetard === cheminVise ? <RouteSkeleton chemin={cheminVise} /> : children;
};
