"use client";

import type { FC } from "react";
import { Button } from "../../../components/button";
import { Dialog } from "../../../components/dialog";
import { DialogOverlay } from "../../../components/dialog-overlay";

const TITLE_ID = "leave-title" as const;

/** Largeur de la boîte, relevée sur 348:4962. */
const WIDTH = 400 as const;

export type LeaveDialogProps = {
  readonly isOpen: boolean;
  readonly onLeave: () => void;
  readonly onStay: () => void;
};

/**
 * VEN-26 : « Back to venues » avec des modifications non enregistrées demande « Leave without
 * saving? », « Leave » / « Stay » — Figma 348:4962 : un `Dialog` sans description, sans croix et
 * sans corps. Échap vaut « Stay ».
 */
export const LeaveDialog: FC<LeaveDialogProps> = ({ isOpen, onLeave, onStay }) => {
  return (
    <DialogOverlay isOpen={isOpen} labelledBy={TITLE_ID} onDismiss={onStay}>
      <Dialog
        onSubmit={onLeave}
        primaryAction={<Button label="Leave" tone="primary" type="submit" />}
        secondaryAction={<Button label="Stay" tone="secondary" onClick={onStay} />}
        title="Leave without saving?"
        titleId={TITLE_ID}
        width={WIDTH}
      />
    </DialogOverlay>
  );
};
