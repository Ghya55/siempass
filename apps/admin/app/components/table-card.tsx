import type { FC, ReactNode } from "react";
import styles from "./table-card.module.css";

export type TableCardProps = {
  children: ReactNode;
};

/* Carte de tableau (Figma `table`, 263:127) : surface relevée, bordure fine, ombre à deux couches.
   Elle contient un `TableCardHeader` puis des `TableCardRow` ; les colonnes, propres à chaque
   écran, sont les enfants de ces lignes. */
export const TableCard: FC<TableCardProps> = ({ children }) => {
  return <div className={styles.tableCard}>{children}</div>;
};

export type TableCardHeaderProps = {
  children: ReactNode;
};

/* Ligne d'en-tête (Figma `TableHeaderRow`, 263:128) : 40 px, collée en haut de la zone qui défile. */
export const TableCardHeader: FC<TableCardHeaderProps> = ({ children }) => {
  return <div className={styles.header}>{children}</div>;
};

export type TableCardRowProps = {
  /* La ligne dont le panneau est ouvert. */
  selected?: boolean;
  children: ReactNode;
};

/* Ligne de données (Figma `PartnerRow`, 263:136) : 48 px, survol en `surface/hover` (263:166). */
export const TableCardRow: FC<TableCardRowProps> = ({ selected = false, children }) => {
  return <div className={`${styles.row} ${selected ? styles.selected : ""}`}>{children}</div>;
};
