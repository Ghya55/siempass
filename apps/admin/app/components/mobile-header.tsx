import type { FC } from "react";
import styles from "./mobile-header.module.css";

export type MobileHeaderProps = {
  /* kind=list, seule variante encore utilisée : la création, la fiche et la modification d'un
     lead sont des `BottomSheet` (LEAD-30). */
  kind: "list";
  title: string;
};

/* Figma `MobileHeader` (463:714) : en-tête de la liste mobile du back-office, grand titre. */
export const MobileHeader: FC<MobileHeaderProps> = ({ title }) => {
  return (
    <header className={styles.list}>
      <h1 className={styles.listTitle}>{title}</h1>
    </header>
  );
};
