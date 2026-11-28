import type { FC, ReactNode } from "react";
import { AdminHeader, type AdminHeaderProps } from "./admin-header";
import { AdminSidebar, type AdminSidebarProps } from "./admin-sidebar";
import styles from "./admin-shell.module.css";

export type AdminShellProps = AdminSidebarProps &
  AdminHeaderProps & {
    /** Panneau de droite (fiche d'un lieu, d'un partenaire), à hauteur du contenu. */
    panneau?: ReactNode;
    children: ReactNode;
  };

/**
 * Coque commune des écrans connectés (Figma « BO v3 », 263:83) : barre latérale et en-tête de la
 * même couleur, en L ; le contenu est posé dedans, coin haut-gauche arrondi, et la coque projette
 * son ombre SUR lui.
 *
 * `data-theme-scope="back-office"` ouvre la portée des variables du thème
 * (`packages/tokens/back-office.css`) : tout ce qui est rendu dans la coque les lit, rien dehors.
 *
 * La fenêtre ne défile pas ; chaque écran décide quelle zone défile (`AdminListPage` pour les
 * tableaux, l'éditeur d'article pour ses deux colonnes).
 */
export const AdminShell: FC<AdminShellProps> = ({ adresse, prenom, demanderSortie, panneau, children }) => {
  return (
    <div className={styles.coquille} data-theme-scope="back-office">
      <span aria-hidden="true" className={styles.shellGlow} />
      <AdminSidebar adresse={adresse} demanderSortie={demanderSortie} />
      <div className={styles.colonne}>
        <AdminHeader adresse={adresse} prenom={prenom} />
        <div className={styles.contenu}>
          <main className={styles.principal}>{children}</main>
          {panneau}
        </div>
      </div>
    </div>
  );
};

export type AdminListPageProps = {
  /** Titre, bouton d'action et barre de filtre : reste fixe. */
  entete: ReactNode;
  /** Messages d'erreur et tableau : seule zone qui défile. */
  children: ReactNode;
};

/* Page de liste (Partners, Venues, Passes) : en-tête fixe, tableau qui défile. */
export const AdminListPage: FC<AdminListPageProps> = ({ entete, children }) => {
  return (
    <>
      <div className={styles.enteteFixe}>{entete}</div>
      <div className={styles.defilement}>{children}</div>
    </>
  );
};
