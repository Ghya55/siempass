"use client";

import { useSyncExternalStore } from "react";
import { ATTRIBUT_THEME, estUnTheme, type Theme } from "../../lib/theme";

/* Le thème posé sur <html> par le script d'avant-rendu et la bascule (lib/theme.ts). */
function lireTheme(): Theme {
  const theme = document.documentElement.getAttribute(ATTRIBUT_THEME);
  return estUnTheme(theme) ? theme : "light";
}

function sAbonner(changer: () => void): () => void {
  const observateur = new MutationObserver(changer);
  observateur.observe(document.documentElement, { attributes: true, attributeFilter: [ATTRIBUT_THEME] });
  return () => {
    observateur.disconnect();
  };
}

/** Le thème du back-office, suivi en direct : l'éditeur bascule avec la coque. */
export function useThemeDuDocument(): Theme {
  return useSyncExternalStore(sAbonner, lireTheme, () => "light");
}
