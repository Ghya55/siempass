import type { CSSProperties, FC, ReactNode } from "react";
import styles from "./table-card.module.css";

export type TableCardProps = {
  children: ReactNode;
};

/* Figma `TableCard` (287:1178) : surface relevée, bordure fine, ombre à deux couches. Elle
   contient un `TableCardHeader` puis des `TableCardRow`, ou un `EmptyState` ; les colonnes,
   propres à chaque écran, sont des `TableCell`. */
export const TableCard: FC<TableCardProps> = ({ children }) => {
  return <div className={styles.tableCard}>{children}</div>;
};

export type TableCardHeaderProps = {
  children: ReactNode;
};

/* Figma `TableCardHeader` (287:1188) : 40 px, collée en haut de la zone qui défile. */
export const TableCardHeader: FC<TableCardHeaderProps> = ({ children }) => {
  return <div className={styles.header}>{children}</div>;
};

export type TableCardRowProps = {
  /* state=selected du Figma : la ligne dont le panneau est ouvert. */
  selected?: boolean;
  /* Donné quand la ligne entière est une seule cible (elle ouvre une fiche) : la ligne est alors
     un bouton. Absent : un conteneur, dont les cibles éventuelles sont dans les cellules. */
  onClick?: () => void;
  children: ReactNode;
};

/* Figma `TableCardRow` (287:1241) : 48 px au moins, filet bas. state=hover et state=selected
   sont portés par le CSS et par `selected`. */
export const TableCardRow: FC<TableCardRowProps> = ({ selected = false, onClick, children }) => {
  const classes = `${styles.row} ${selected ? styles.selected : ""}`;

  if (onClick === undefined) {
    return <div className={classes}>{children}</div>;
  }

  return (
    <button aria-pressed={selected} className={`${classes} ${styles.rowButton}`} onClick={onClick} type="button">
      {children}
    </button>
  );
};

/* strong : la première colonne, celle qui nomme la ligne. muted : une information secondaire. */
export type TonCellule = "strong" | "default" | "muted";

export type TableCellProps = {
  /* Largeur de la colonne en px, relevée sur le Figma de l'écran. Absente : la colonne partage
     la place restante avec les autres colonnes sans largeur. */
  width?: number;
  /* Largeur maximale, en px, d'une colonne sans largeur : elle partage la place restante sans
     dépasser sa largeur du Figma (« Partner » du tableau Venues, 280 px). */
  maxWidth?: number;
  tone?: TonCellule;
  /* Seconde ligne atténuée, sous la valeur (le lieu d'une validation, 289:1043). */
  secondLine?: string;
  /* Texte complet au survol, quand la cellule affiche une valeur abrégée. */
  title?: string;
  children?: ReactNode;
};

const CLASSE_TON: Record<TonCellule, string | undefined> = {
  strong: styles.strong,
  default: styles.default,
  muted: styles.muted,
};

/* Une colonne d'une ligne ou d'un en-tête de tableau (cadres `th · …` et cellules des lignes du
   Figma) : mise en page seulement. Dans un `TableCardHeader`, le texte prend le style de
   l'en-tête, quel que soit `tone`. */
export const TableCell: FC<TableCellProps> = ({
  width,
  maxWidth,
  tone = "default",
  secondLine,
  title,
  children,
}) => {
  /* Une largeur est une donnée de l'écran, pas un token : elle passe par une propriété
     personnalisée, que la feuille de style lit. */
  const largeurs: Record<string, string> = {};
  if (width !== undefined) {
    largeurs["--largeur-colonne"] = `${width}px`;
  }
  if (maxWidth !== undefined) {
    largeurs["--largeur-max-colonne"] = `${maxWidth}px`;
  }
  const largeur: CSSProperties = largeurs;

  return (
    <span className={width === undefined ? styles.cellFluid : styles.cellFixed} style={largeur} title={title}>
      <span className={`${styles.cellText} ${CLASSE_TON[tone] ?? ""}`}>{children}</span>
      {secondLine !== undefined && <span className={styles.secondLine}>{secondLine}</span>}
    </span>
  );
};
