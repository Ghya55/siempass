"use client";

import type { FC } from "react";
import styles from "./chip.module.css";

export type ChipProps = {
  label: string;
  /* La valeur du champ correspond au raccourci (« 30 days » pour 30, CAT-4). */
  selected: boolean;
  onClick: () => void;
};

/* Figma `Chip` (332:646) : raccourci cliquable en pilule. */
export const Chip: FC<ChipProps> = ({ label, selected, onClick }) => {
  return (
    <button
      aria-pressed={selected}
      className={selected ? styles.chipSelected : styles.chip}
      onClick={onClick}
      type="button"
    >
      {label}
    </button>
  );
};
