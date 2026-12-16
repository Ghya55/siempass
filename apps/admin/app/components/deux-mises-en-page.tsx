import type { FC, ReactNode } from "react";
import styles from "./deux-mises-en-page.module.css";

export type DeuxMisesEnPageProps = {
  /** Au-dessus du point de rupture mobile du back-office (767 px) : la page du bureau. */
  bureau: ReactNode;
  /** À 767 px et moins : l'écran du téléphone (`MobileScreen`). */
  telephone: ReactNode;
};

/**
 * Une adresse, deux mises en page (specs/leads.md, détails techniques) : les deux sont rendues, la
 * largeur de l'écran choisit laquelle se voit. Pas de détection dans le navigateur : le serveur
 * envoie la bonne page du premier coup, sans saut à l'hydratation. Ce n'est pas un composant du
 * Figma, seulement une mise en page ; la partie cachée n'est ni visible ni lue par un lecteur
 * d'écran (`display: none`).
 */
export const DeuxMisesEnPage: FC<DeuxMisesEnPageProps> = ({ bureau, telephone }) => {
  return (
    <>
      <div className={styles.bureau}>{bureau}</div>
      <div className={styles.telephone}>{telephone}</div>
    </>
  );
};

export type SurLeBureauProps = {
  children: ReactNode;
};

/** Ce qui n'existe qu'au bureau, hors de la page elle-même (le panneau de droite). */
export const SurLeBureau: FC<SurLeBureauProps> = ({ children }) => {
  return <div className={styles.bureau}>{children}</div>;
};
