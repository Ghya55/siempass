"use client";

import type { FC } from "react";
import { Check, CircleAlert, LoaderCircle } from "lucide-react";
import type { EtatEnregistrement } from "./use-enregistrement-auto";
import styles from "./save-status.module.css";

export type SaveStatusProps = {
  readonly etat: EtatEnregistrement;
  readonly onReessayer: () => void;
};

/**
 * L'état de l'enregistrement, toujours visible (DOC-13, DOC-16) : « Saving… », « Saved »,
 * « Couldn't save » avec « Try again ». Jamais le message de la base.
 *
 * FIGMA-MANQUANT: indicateur non dessiné ; texte discret en haut de la page, comme Notion.
 */
export const SaveStatus: FC<SaveStatusProps> = ({ etat, onReessayer }) => {
  switch (etat) {
    case "enregistre":
      return (
        <p aria-live="polite" className={styles.etat}>
          <Check aria-hidden="true" size={14} />
          Saved
        </p>
      );
    case "en-cours":
      return (
        <p aria-live="polite" className={styles.etat}>
          <LoaderCircle aria-hidden="true" className={styles.roue} size={14} />
          Saving…
        </p>
      );
    case "echec":
      return (
        <p className={styles.echec} role="alert">
          <CircleAlert aria-hidden="true" size={14} />
          Couldn&apos;t save
          <button className={styles.reessayer} onClick={onReessayer} type="button">
            Try again
          </button>
        </p>
      );
    default:
      return assertNever(etat);
  }
};

function assertNever(valeur: never): never {
  throw new Error(`État d'enregistrement inconnu : ${String(valeur)}`);
}
