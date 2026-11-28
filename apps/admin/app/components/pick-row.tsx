"use client";

import type { FC } from "react";
import { Checkbox } from "./checkbox";
import { StatusPill } from "./status-pill";
import styles from "./pick-row.module.css";

export type PickRowProps = {
  id: string;
  label: string;
  checked: boolean;
  /* À droite : la date d'un événement (« 5 Dec »). `null` : `hasMeta=false`. */
  meta: string | null;
  /* La pastille « Draft » d'un lieu en brouillon (CAT-7). */
  isDraft: boolean;
  onToggle: (id: string) => void;
};

/* Figma `PickRow` (334:671) : ligne cochable d'une `PickList`. Toute la ligne est cliquable : la
   ligne est le libellé de sa case native, cachée derrière le dessin de `Checkbox`. */
export const PickRow: FC<PickRowProps> = ({ id, label, checked, meta, isDraft, onToggle }) => {
  return (
    <li>
      <label className={styles.pickRow}>
        <input
          checked={checked}
          className={styles.native}
          onChange={() => {
            onToggle(id);
          }}
          type="checkbox"
        />
        <Checkbox checked={checked} />
        <span className={styles.label}>{label}</span>
        {meta !== null && <span className={styles.meta}>{meta}</span>}
        {isDraft && <StatusPill label="Draft" tone="neutral" />}
      </label>
    </li>
  );
};
