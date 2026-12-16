"use client";

import { useRef, type FC, type ReactNode } from "react";
import { useZoneVisible } from "./use-zone-visible";
import styles from "./mobile-screen.module.css";

export type MobileScreenProps = {
  /** Un `MobileHeader`. */
  header: ReactNode;
  /** Un `MobileActionBar`, ou rien (la fiche d'un lead n'en a pas). */
  actionBar?: ReactNode;
  /** Le corps, seule zone qui défile. */
  children: ReactNode;
  /** Le corps est en chargement (squelette). */
  isBusy?: boolean;
};

/**
 * Mise en page d'un écran mobile du back-office (Leads, specs/leads.md bloc 2) : en-tête, corps
 * qui défile, barre d'action à portée du pouce. Ce n'est pas un composant du Figma, seulement le
 * cadre des écrans 465:766 et suivants.
 *
 * Sous le point de rupture (767 px), l'écran occupe tout le téléphone et la coque du bureau
 * s'efface : `data-ecran-mobile` est ce que lit `admin-shell.module.css`. Au-dessus, en attendant
 * le tableau (PR 3), le même écran est posé au milieu du contenu de la coque.
 */
export const MobileScreen: FC<MobileScreenProps> = ({ header, actionBar, children, isBusy = false }) => {
  const ecran = useRef<HTMLDivElement | null>(null);
  useZoneVisible(ecran);

  return (
    <div className={styles.ecran} data-ecran-mobile="" ref={ecran}>
      {header}
      <div aria-busy={isBusy ? true : undefined} className={styles.corps}>
        {children}
      </div>
      {actionBar}
    </div>
  );
};
