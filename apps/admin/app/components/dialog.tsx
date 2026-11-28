"use client";

import type { CSSProperties, FC, ReactNode } from "react";
import { X } from "lucide-react";
import styles from "./dialog.module.css";

/* Largeur du composant Figma (335:751). */
const LARGEUR_PAR_DEFAUT = 480 as const;

export type DialogClose = {
  /* Nom accessible de la croix, qui n'a pas de libellé dans le Figma. */
  readonly label: string;
  readonly onClose: () => void;
};

export type DialogProps = {
  /* L'identifiant posé sur le titre : `DialogOverlay` s'en sert pour nommer la boîte. */
  titleId: string;
  title: string;
  /* Absente : `hasDescription=false`. */
  description?: string;
  /* Absente : `hasClose=false`. */
  close?: DialogClose;
  /* Largeur de la boîte en px, relevée sur le Figma de l'écran (400 pour « Leave without
     saving? », 348:4962). Absente : celle du composant. */
  width?: number;
  /* L'instance `secondaryAction` exposée dans le pied : un `Button` secondaire. */
  secondaryAction: ReactNode;
  /* L'instance `primaryAction` exposée dans le pied : un `Button` principal de type submit. */
  primaryAction: ReactNode;
  /* Le corps et le pied forment un seul formulaire : l'action principale l'envoie. */
  onSubmit: () => void;
  /* Slot `body` : les champs. Absent : `hasBody=false`. */
  children?: ReactNode;
};

/* Figma `Dialog` (335:751) : modale. Se pose dans `DialogOverlay`. Sert à l'ajout d'un partenaire
   et à « Leave without saving? ». */
export const Dialog: FC<DialogProps> = ({
  titleId,
  title,
  description,
  close,
  width = LARGEUR_PAR_DEFAUT,
  secondaryAction,
  primaryAction,
  onSubmit,
  children,
}) => {
  /* La largeur est une donnée de l'écran, pas un token : elle passe par une propriété
     personnalisée, que la feuille de style lit. */
  const largeurs: Record<string, string> = { "--largeur-dialog": `${width}px` };
  const largeur: CSSProperties = largeurs;

  return (
    <div className={styles.dialog} style={largeur}>
      <header className={styles.header}>
        <div className={styles.titleBlock}>
          <h2 className={styles.title} id={titleId}>
            {title}
          </h2>
          {description !== undefined && <p className={styles.description}>{description}</p>}
        </div>
        {close !== undefined && (
          <button aria-label={close.label} className={styles.close} onClick={close.onClose} type="button">
            <X aria-hidden="true" size={20} />
          </button>
        )}
      </header>
      <form
        className={styles.form}
        noValidate
        onSubmit={(evenement) => {
          evenement.preventDefault();
          onSubmit();
        }}
      >
        {children !== undefined && <div className={styles.body}>{children}</div>}
        <div className={styles.footer}>
          {secondaryAction}
          {primaryAction}
        </div>
      </form>
    </div>
  );
};
