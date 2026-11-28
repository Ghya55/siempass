import { Suspense, type FC, type ReactNode } from "react";
import { AdminHeader } from "./admin-header";
import { AdminSidebar } from "./admin-sidebar";
import { AdresseDuCompte, AvatarDuCompte, AvatarEnAttente } from "./compte-connecte";
import { ContenuDePage } from "./contenu-de-page";
import { CoqueProvider } from "./coque-contexte";
import styles from "./admin-shell.module.css";

/**
 * Coque commune des écrans connectés (Figma « BO v3 », 263:83) : barre latérale et en-tête de la
 * même couleur, en L ; le contenu est posé dedans, coin haut-gauche arrondi, et la coque projette
 * son ombre SUR lui.
 *
 * Rendue par `app/(bo)/layout.tsx`, une fois : d'un écran à l'autre, seul le contenu change
 * (plan du 28/11, lot 1). Elle ne lit aucune donnée elle-même ; le compte connecté arrive dans
 * ses deux emplacements derrière `<Suspense>`, pour que la coque fasse partie de ce que Next
 * précharge.
 *
 * `data-theme-scope="back-office"` ouvre la portée des variables du thème
 * (`packages/tokens/back-office.css`) : tout ce qui est rendu dans la coque les lit, rien dehors.
 *
 * La fenêtre ne défile pas ; chaque écran décide quelle zone défile (`AdminListPage` pour les
 * tableaux, l'éditeur d'article pour ses deux colonnes).
 */
export const AdminShell: FC<{ children: ReactNode }> = ({ children }) => {
  return (
    <CoqueProvider>
      <div className={styles.coquille} data-theme-scope="back-office">
        <span aria-hidden="true" className={styles.shellGlow} />
        <AdminSidebar
          compte={
            <Suspense fallback={null}>
              <AdresseDuCompte />
            </Suspense>
          }
        />
        <div className={styles.colonne}>
          <AdminHeader
            avatar={
              <Suspense fallback={<AvatarEnAttente />}>
                <AvatarDuCompte />
              </Suspense>
            }
          />
          <div className={styles.contenu}>
            <ContenuDePage>{children}</ContenuDePage>
          </div>
        </div>
      </div>
    </CoqueProvider>
  );
};
