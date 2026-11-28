import type { FC, ReactNode } from "react";
import styles from "./empty-state.module.css";

export type EmptyStateProps = {
  title: string;
  /* Instance swap `icon` du Figma : une icône Lucide de 24 px, celle de l'écran (ou l'alerte
     d'un échec de lecture). Absente : la phrase seule, comme l'état vide de Venues (305:2004). */
  icon?: ReactNode;
};

/* Figma `EmptyState` (288:977) : état vide ou erreur de lecture d'un tableau, icône puis phrase.
   Se place dans une `TableCard`, sous l'en-tête. */
export const EmptyState: FC<EmptyStateProps> = ({ title, icon }) => {
  return (
    <div className={styles.emptyState}>
      {icon !== undefined && (
        <span aria-hidden="true" className={styles.icone}>
          {icon}
        </span>
      )}
      <p className={styles.titre}>{title}</p>
    </div>
  );
};
