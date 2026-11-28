"use client";

import type { FC } from "react";
import styles from "./segmented-control.module.css";

export type SegmentedOption<Valeur extends string> = {
  readonly value: Valeur;
  readonly label: string;
};

export type SegmentedControlProps<Valeur extends string> = {
  /* Nom accessible du groupe : le libellé du champ (« Validity », « Venues »). */
  label: string;
  /* Deux segments, toujours : `firstLabel` et `secondLabel` du Figma, chacun avec sa valeur. */
  options: readonly [SegmentedOption<Valeur>, SegmentedOption<Valeur>];
  /* `selected` du Figma (first, second), exprimé par la valeur choisie. */
  value: Valeur;
  onChange: (valeur: Valeur) => void;
};

/* Figma `SegmentedControl` (332:657) : choix exclusif entre deux modes, pleine largeur, deux
   segments égaux en pilule. Rendu en groupe de boutons radio. */
export const SegmentedControl = <Valeur extends string>({
  label,
  options,
  value,
  onChange,
}: SegmentedControlProps<Valeur>): ReturnType<FC> => {
  return (
    <div aria-label={label} className={styles.segmentedControl} role="radiogroup">
      {options.map((option) => {
        const selected = option.value === value;

        return (
          <button
            aria-checked={selected}
            className={selected ? styles.segmentSelected : styles.segment}
            key={option.value}
            onClick={() => {
              onChange(option.value);
            }}
            role="radio"
            type="button"
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
};
