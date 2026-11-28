import { Search } from "lucide-react";
import type { FC, ReactNode } from "react";
import { ThemeToggle } from "./theme-toggle";
import styles from "./admin-header.module.css";

export type AdminHeaderProps = {
  /** L'avatar du compte connecté (`AvatarDuCompte`), derrière son `<Suspense>`. */
  avatar: ReactNode;
};

/* En-tête de la coque (Figma `header`, 263:108) : recherche, bascule de thème, avatar. */
export const AdminHeader: FC<AdminHeaderProps> = ({ avatar }) => {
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
      {avatar}
    </header>
  );
};
