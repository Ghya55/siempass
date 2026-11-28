/* Thème du back-office (clair, sombre) : ce que le script d'avant-rendu et la bascule partagent. */

export const THEMES = ["light", "dark"] as const;

export type Theme = (typeof THEMES)[number];

/** Clé `localStorage` du choix de l'utilisateur. Absente : on suit la préférence du système. */
export const CLE_THEME = "siempass-admin-theme" as const;

/** Attribut posé sur <html> ; `packages/tokens/back-office.css` y accroche le mode sombre. */
export const ATTRIBUT_THEME = "data-theme" as const;

export function estUnTheme(valeur: string | null): valeur is Theme {
  return valeur === "light" || valeur === "dark";
}

/**
 * Exécuté dans <head>, avant le premier rendu : le thème est posé sur <html> avant que le
 * navigateur ne peigne, donc pas d'éclair clair en mode sombre. Choix mémorisé d'abord, sinon
 * préférence du système. `try` : `localStorage` peut être refusé (navigation privée stricte).
 */
export const SCRIPT_THEME_AVANT_RENDU = `(function () {
  var theme = null;
  try {
    theme = window.localStorage.getItem("${CLE_THEME}");
  } catch (erreur) {}
  if (theme !== "light" && theme !== "dark") {
    theme = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }
  document.documentElement.setAttribute("${ATTRIBUT_THEME}", theme);
})();`;
