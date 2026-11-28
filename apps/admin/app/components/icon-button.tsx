"use client";

import type { FC, ReactNode } from "react";
import styles from "./icon-button.module.css";

export type IconButtonProps = {
  /* Instance swap `icon` du Figma : une icône Lucide de 16 px. */
  icon: ReactNode;
  /* Nom accessible : le bouton n'a pas de libellé visible. */
  label: string;
  onClick: () => void;
};

/* Figma `IconButton` (284:631) : bouton rond à icône seule, 36 px, style secondaire. */
export const IconButton: FC<IconButtonProps> = ({ icon, label, onClick }) => {
  return (
    <button aria-label={label} className={styles.iconButton} onClick={onClick} type="button">
      {icon}
    </button>
  );
};
