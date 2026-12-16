import type { FC } from "react";
import styles from "./lead-title.module.css";

export type LeadTitleProps = {
  name: string;
};

/* Figma `LeadTitle` (503:3324) : le nom du lead en tête du corps de la fiche (LEAD-30), jusqu'à
   trois lignes, puis points de suspension. */
export const LeadTitle: FC<LeadTitleProps> = ({ name }) => {
  return <h2 className={styles.leadTitle}>{name}</h2>;
};
