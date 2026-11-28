import type { FC } from "react";
import { TableCardHeader, TableCell } from "./table-card";
import styles from "./artist-row.module.css";

/* Figma `ArtistTableHeaderRow` (337:7073) : Name, Category, Social, puis la colonne de l'action
   « Delete », sans libellé. */
export const ArtistTableHeaderRow: FC = () => {
  return (
    <TableCardHeader>
      <TableCell>Name</TableCell>
      <TableCell>Category</TableCell>
      <TableCell>Social</TableCell>
      <span aria-hidden="true" className={styles.action} />
    </TableCardHeader>
  );
};
