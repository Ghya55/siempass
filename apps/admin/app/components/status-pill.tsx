import type { FC } from "react";
import styles from "./status-pill.module.css";

export type ToneStatut = "success" | "neutral";

export type StatusPillProps = {
  tone: ToneStatut;
  label: string;
};

const CLASSE: Record<ToneStatut, string | undefined> = {
  success: styles.success,
  neutral: styles.neutral,
};

/* Pastille de statut (Figma « Status · sent » 263:145, « Status · not sent » 263:160) : un point
   de 6 px à la couleur du texte, puis le libellé. Deux tons seulement : ceux qui sont dessinés. */
export const StatusPill: FC<StatusPillProps> = ({ tone, label }) => {
  return (
    <span className={`${styles.statusPill} ${CLASSE[tone] ?? ""}`}>
      <span aria-hidden="true" className={styles.dot} />
      {label}
    </span>
  );
};
