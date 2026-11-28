"use client";

import { Moon, Sun } from "lucide-react";
import { useSyncExternalStore, type FC } from "react";
import { ATTRIBUT_THEME, CLE_THEME, estUnTheme, type Theme } from "@/app/lib/theme";
import styles from "./theme-toggle.module.css";

/* Le thème courant est l'attribut `data-theme` de <html>, posé avant le rendu par le script de
   `app/layout.tsx`. Le serveur ne le connaît pas : il rend « light », et React recale le libellé
   après l'hydratation, sans avertissement (`useSyncExternalStore`). */
function lireTheme(): Theme {
  const valeur = document.documentElement.getAttribute(ATTRIBUT_THEME);

  return estUnTheme(valeur) ? valeur : "light";
}

function lireThemeServeur(): Theme {
  return "light";
}

function ecouterTheme(prevenir: () => void): () => void {
  const observateur = new MutationObserver(prevenir);
  observateur.observe(document.documentElement, { attributes: true, attributeFilter: [ATTRIBUT_THEME] });

  return () => {
    observateur.disconnect();
  };
}

function choisirTheme(theme: Theme): void {
  document.documentElement.setAttribute(ATTRIBUT_THEME, theme);

  try {
    window.localStorage.setItem(CLE_THEME, theme);
  } catch {
    /* `localStorage` refusé : le thème vaut pour la page, il ne sera pas mémorisé. */
  }
}

/* Bascule clair / sombre de l'en-tête (Figma `themeToggle`, 263:113). Les deux icônes sont dans
   le DOM ; c'est le CSS qui montre la lune en clair et le soleil en sombre, d'après `data-theme` :
   l'icône est donc juste dès le premier rendu. */
export const ThemeToggle: FC = () => {
  const theme = useSyncExternalStore(ecouterTheme, lireTheme, lireThemeServeur);
  const autre: Theme = theme === "dark" ? "light" : "dark";

  return (
    <button
      aria-label={autre === "dark" ? "Switch to dark theme" : "Switch to light theme"}
      className={styles.themeToggle}
      onClick={() => {
        choisirTheme(autre);
      }}
      type="button"
    >
      <Moon aria-hidden="true" className={styles.moon} size={18} />
      <Sun aria-hidden="true" className={styles.sun} size={18} />
    </button>
  );
};
