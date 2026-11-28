"use client";

import type { FC, ReactNode } from "react";
import { TableCardRow, TableCell } from "./table-card";
import styles from "./artist-row.module.css";

export type ArtistRowProps = {
  id: string;
  name: string;
  /* Texte libre (ART-2). */
  category: string;
  /* Le réseau social, ou « — » s'il est vide. */
  social: string;
  selected: boolean;
  onSelect: (id: string) => void;
  /* L'instance `delete` exposée par le Figma : un `Button` secondaire `sm`, dont le premier clic
     change le libellé en « Confirm delete » (ART-8). */
  deleteAction: ReactNode;
};

/* Figma `ArtistRow` (337:7123). Deux cibles dans la ligne : le nom, la catégorie et le réseau
   ouvrent la fiche ; « Delete » supprime. Un bouton ne peut pas vivre dans un bouton : la ligne
   est un conteneur, chaque cible est un élément cliquable à part, comme `PartnerRow`. */
export const ArtistRow: FC<ArtistRowProps> = ({ id, name, category, social, selected, onSelect, deleteAction }) => {
  return (
    <TableCardRow selected={selected}>
      <button
        aria-pressed={selected}
        className={styles.open}
        onClick={() => {
          onSelect(id);
        }}
        type="button"
      >
        <TableCell tone="strong">{name}</TableCell>
        <TableCell>{category}</TableCell>
        <TableCell tone="muted">{social}</TableCell>
      </button>
      <span className={styles.action}>{deleteAction}</span>
    </TableCardRow>
  );
};
