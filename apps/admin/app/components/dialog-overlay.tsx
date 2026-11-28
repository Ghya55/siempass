"use client";

import { useEffect, useRef, type FC, type ReactNode, type SyntheticEvent } from "react";
import styles from "./dialog-overlay.module.css";

export type DialogOverlayProps = {
  isOpen: boolean;
  /* Échap : la boîte se ferme sans rien faire (« Cancel », « Stay »). */
  onDismiss: () => void;
  /* L'identifiant du titre de la boîte, qui la nomme pour les lecteurs d'écran. */
  labelledBy: string;
  /* Slot `dialog` : une instance de `Dialog`, centrée. */
  children: ReactNode;
};

/* Figma `DialogOverlay` (335:765) : le voile de modale (`overlay/scrim`) posé par-dessus l'écran,
   la boîte au centre. C'est un `<dialog>` natif ouvert en modale : le navigateur garde le focus
   dans la boîte et rend le reste de l'écran inerte. Le voile est son `::backdrop`. */
export const DialogOverlay: FC<DialogOverlayProps> = ({ isOpen, onDismiss, labelledBy, children }) => {
  const dialogRef = useRef<HTMLDialogElement | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog === null) {
      return;
    }
    if (isOpen && !dialog.open) {
      dialog.showModal();
    } else if (!isOpen && dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  /* Le navigateur fermerait la boîte lui-même : c'est l'écran qui décide, par `isOpen`. */
  const dismiss = (event: SyntheticEvent<HTMLDialogElement>): void => {
    event.preventDefault();
    onDismiss();
  };

  return (
    <dialog aria-labelledby={labelledBy} className={styles.dialogOverlay} onCancel={dismiss} ref={dialogRef}>
      {children}
    </dialog>
  );
};
