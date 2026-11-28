"use client";

import type { FC, ReactNode } from "react";
import { X } from "lucide-react";
import { StatusPill, type StatusPillProps } from "./status-pill";
import styles from "./side-panel.module.css";

export type SidePanelProps = {
  title: string;
  /* La `StatusPill` sous le titre. Absente : `hasStatus=false`. */
  status?: StatusPillProps;
  /* Slot `actions`, sous l'en-tête. Absent : `hasActions=false`. */
  actions?: ReactNode;
  /* L'instance `primaryAction` exposée dans le pied : un `Button` de type submit. */
  primaryAction: ReactNode;
  /* Le corps et le pied forment un seul formulaire : « Save » l'envoie. */
  onSubmit: () => void;
  onClose: () => void;
  /* Nom accessible de la croix, qui n'a pas de libellé dans le Figma. */
  closeLabel: string;
  /* Slot `body` : les champs. */
  children: ReactNode;
};

/* Figma `SidePanel` (300:760) : panneau latéral droit de 440 px, pour la fiche d'un élément
   ouverte depuis un tableau. */
export const SidePanel: FC<SidePanelProps> = ({
  title,
  status,
  actions,
  primaryAction,
  onSubmit,
  onClose,
  closeLabel,
  children,
}) => {
  return (
    <aside className={styles.sidePanel}>
      <header className={styles.header}>
        <div className={styles.titleBlock}>
          <h2 className={styles.title}>{title}</h2>
          {status !== undefined && <StatusPill label={status.label} tone={status.tone} />}
        </div>
        <button aria-label={closeLabel} className={styles.close} onClick={onClose} type="button">
          <X aria-hidden="true" size={20} />
        </button>
      </header>
      {actions !== undefined && <div className={styles.actions}>{actions}</div>}
      <form
        className={styles.form}
        noValidate
        onSubmit={(evenement) => {
          evenement.preventDefault();
          onSubmit();
        }}
      >
        <div className={styles.body}>{children}</div>
        <div className={styles.footer}>{primaryAction}</div>
      </form>
    </aside>
  );
};
