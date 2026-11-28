import { Search } from "lucide-react";
import type { FC } from "react";
import { ThemeToggle } from "./theme-toggle";
import styles from "./admin-header.module.css";

export type AdminHeaderProps = {
  /** Adresse du compte connecté. Vide seulement si la session s'est éteinte entre-temps. */
  adresse: string;
  /** Prénom du compte connecté (`profiles.prenom`). `null` : le compte n'a pas de ligne de profil. */
  prenom: string | null;
};

/* En-tête de la coque (Figma `header`, 263:108) : recherche, bascule de thème, avatar. */
export const AdminHeader: FC<AdminHeaderProps> = ({ adresse, prenom }) => {
  return (
    <header className={styles.header}>
      {/* SPEC-MANQUANTE: recherche du header. Le champ est rendu tel que dessiné (263:109), inerte :
          aucune spec ne dit ce qu'il cherche. Désactivé, il ne prend ni le focus ni la saisie. */}
      <label className={styles.search}>
        <Search aria-hidden="true" size={16} />
        <input aria-label="Search" className={styles.searchInput} disabled placeholder="Search" type="search" />
      </label>
      <div className={styles.spacer} />
      <ThemeToggle />
      <span className={styles.avatar} title={adresse === "" ? undefined : adresse}>
        {initialeDuCompte(prenom, adresse)}
      </span>
    </header>
  );
};

/* L'initiale du prénom ; sans prénom, celle de l'adresse ; sans session, rien d'affirmé. */
function initialeDuCompte(prenom: string | null, adresse: string): string {
  const source = prenom !== null && prenom.trim() !== "" ? prenom.trim() : adresse.trim();

  return source === "" ? "?" : source.slice(0, 1).toUpperCase();
}
