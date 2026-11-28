import type { FC } from "react";
import styles from "./status-pill.module.css";

export type ToneStatut = "success" | "neutral" | "danger" | "warning";

export type StatusPillProps = {
  tone: ToneStatut;
  label: string;
};

const CLASSE: Record<ToneStatut, string | undefined> = {
  success: styles.success,
  neutral: styles.neutral,
  danger: styles.danger,
  warning: styles.warning,
};

/* Figma `StatusPill` (284:606) : un point de 6 px à la couleur du texte, puis le libellé. Le ton
   choisit la paire `status/<ton>-bg` et `status/<ton>-text`. */
export const StatusPill: FC<StatusPillProps> = ({ tone, label }) => {
  return (
    <span className={`${styles.statusPill} ${CLASSE[tone] ?? ""}`}>
      <span aria-hidden="true" className={styles.dot} />
      {label}
    </span>
  );
};
