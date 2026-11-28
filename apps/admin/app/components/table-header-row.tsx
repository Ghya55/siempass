import type { FC } from "react";
import { TableCardHeader } from "./table-card";
import styles from "./table-header-row.module.css";

/* En-tête du tableau des partenaires (Figma `TableHeaderRow`, 263:128) : Contact, Venues,
   Access link, puis la colonne d'action, sans titre. */
export const TableHeaderRow: FC = () => {
  return (
    <TableCardHeader>
      <span className={styles.colonneContact}>Contact</span>
      <span className={styles.colonneVenues}>Venues</span>
      <span className={styles.colonneAccessLink}>Access link</span>
      <span aria-hidden="true" className={styles.colonneAction} />
    </TableCardHeader>
  );
};
