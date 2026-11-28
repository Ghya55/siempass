"use client";

import { useEffect, type FC, type ReactNode } from "react";
import { useCoque, type DemanderSortie } from "./coque-contexte";
import styles from "./admin-shell.module.css";

export type AdminScreenProps = {
  /** Panneau de droite (fiche d'un lieu, d'un partenaire), à hauteur du contenu. */
  panneau?: ReactNode;
  /**
   * Donné par un écran qui a des modifications non enregistrées : une sortie par la barre (lien ou
   * « Sign out ») lui est remise au lieu d'avoir lieu, et c'est lui qui la confirme.
   */
  demanderSortie?: DemanderSortie;
  children: ReactNode;
};

/**
 * Ce qu'un écran pose dans la coque : son contenu et, s'il en a un, son panneau de droite. La
 * coque elle-même (barre, en-tête) est rendue une fois par `app/(bo)/layout.tsx` et reste montée
 * d'un écran à l'autre.
 */
export const AdminScreen: FC<AdminScreenProps> = ({ panneau, demanderSortie, children }) => {
  const { retenirLesSorties } = useCoque();

  useEffect(() => {
    retenirLesSorties(demanderSortie);

    return () => {
      retenirLesSorties(undefined);
    };
  }, [demanderSortie, retenirLesSorties]);

  return (
    <>
      <main className={styles.principal}>{children}</main>
      {panneau}
    </>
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
