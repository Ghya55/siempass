"use client";

import Link from "next/link";
import { memo, type FC, type MouseEvent } from "react";
import type { EtatPartenaire } from "@siempass/db";
import { ChevronLeft } from "lucide-react";
import { Button } from "../../../components/button";
import { StatusPill } from "../../../components/status-pill";
import { PASTILLE_DE_L_ETAT } from "../../../lib/etat";
import styles from "./editor-header.module.css";

const CHEVRON_SIZE = 14 as const;

/** « Back to venues » mène à la page Venues (partie 2 de specs/venues.md). */
export const VENUES_PATH = "/venues" as const;

export type EditorHeaderProps = {
  readonly name: string;
  /** L'état du lieu, rendu par la `StatusPill` exposée du Figma (Draft, Live). */
  readonly state: EtatPartenaire;
  /** Propriété Figma `hasUnsavedChanges` : affiche « Unsaved changes ». */
  readonly hasUnsavedChanges: boolean;
  readonly isSaveDisabled: boolean;
  readonly onSave: () => void;
  /** Reçoit le clic sur « Back to venues » : l'écran l'arrête s'il faut demander (VEN-26). */
  readonly onBack: (event: MouseEvent<HTMLAnchorElement>) => void;
};

/**
 * Figma `EditorHeader` (300:631) : « Back to venues », le nom du lieu (non modifiable ici), l'état,
 * « Unsaved changes », « Save » (bloc 4 de la spec). Reste fixe en haut de la page.
 */
export const EditorHeader: FC<EditorHeaderProps> = memo(function EditorHeader({
  name,
  state,
  hasUnsavedChanges,
  isSaveDisabled,
  onSave,
  onBack,
}) {
  const pill = PASTILLE_DE_L_ETAT[state];

  return (
    <header className={styles.editorHeader}>
      <div className={styles.title}>
        <Link className={styles.back} href={VENUES_PATH} onClick={onBack}>
          <ChevronLeft aria-hidden="true" size={CHEVRON_SIZE} />
          Back to venues
        </Link>
        <div className={styles.name}>
          <h1 className={styles.nameText}>{name}</h1>
          <StatusPill label={pill.label} tone={pill.tone} />
        </div>
      </div>
      {hasUnsavedChanges ? (
        <p className={styles.saveState}>
          <span className={styles.dot} aria-hidden="true" />
          Unsaved changes
        </p>
      ) : null}
      {/* « Save » est désactivé pendant un envoi de photo (348:4726).
          FIGMA-MANQUANT: aucun état « enregistrement en cours » ni « enregistré » n'est dessiné :
          « Save » est désactivé de la même façon pendant l'enregistrement. */}
      <Button label="Save" tone="primary" onClick={onSave} disabled={isSaveDisabled} />
    </header>
  );
});
