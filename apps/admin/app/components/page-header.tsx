import type { FC, ReactNode } from "react";
import styles from "./page-header.module.css";

export type PageHeaderProps = {
  title: string;
  /* Le compte sous le titre (« 10 venues »). `null` : `hasSubtitle=false`. */
  subtitle: string | null;
  /* L'instance `primaryAction` exposée par le Figma : un `Button` principal. Absent :
     `hasPrimaryAction=false`. */
  primaryAction?: ReactNode;
};

/* Figma `PageHeader` (287:1018), kind=list : titre, compte, action principale.
   kind=form (fil d'Ariane, Cancel, Save) n'est pas codé : aucun écran ne s'en sert, l'ajout d'un
   partenaire reste une modale. */
export const PageHeader: FC<PageHeaderProps> = ({ title, subtitle, primaryAction }) => {
  return (
    <div className={styles.pageHeader}>
      <div className={styles.title}>
        <h1 className={styles.titre}>{title}</h1>
        {subtitle !== null && <p className={styles.sousTitre}>{subtitle}</p>}
      </div>
      {primaryAction}
    </div>
  );
};
