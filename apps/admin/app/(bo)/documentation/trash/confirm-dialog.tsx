"use client";

import { useEffect, useRef, type FC, type SyntheticEvent } from "react";
import { Button } from "@/app/components/button";
import styles from "./confirm-dialog.module.css";

export type ConfirmDialogProps = {
  readonly isOpen: boolean;
  readonly onConfirm: () => void;
  readonly onCancel: () => void;
};

/**
 * DOC-42 : « Delete permanently? », « This can't be undone. », « Delete » / « Cancel ».
 *
 * FIGMA-MANQUANT: boîte non dessinée. Même construction que « Leave without saving? » (VEN-26) :
 * `<dialog>` natif, Échap vaut « Cancel ».
 */
export const ConfirmDialog: FC<ConfirmDialogProps> = ({ isOpen, onConfirm, onCancel }) => {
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

  const cancel = (event: SyntheticEvent<HTMLDialogElement>): void => {
    event.preventDefault();
    onCancel();
  };

  return (
    <dialog aria-describedby="delete-detail" aria-labelledby="delete-title" className={styles.dialog} onCancel={cancel} ref={dialogRef}>
      <p className={styles.question} id="delete-title">
        Delete permanently?
      </p>
      <p className={styles.detail} id="delete-detail">
        This can&apos;t be undone.
      </p>
      <div className={styles.actions}>
        <Button label="Cancel" onClick={onCancel} tone="secondary" />
        <Button label="Delete" onClick={onConfirm} tone="primary" />
      </div>
    </dialog>
  );
};
