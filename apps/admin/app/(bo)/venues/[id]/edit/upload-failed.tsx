import type { FC } from "react";
import { CircleAlert, RefreshCw } from "lucide-react";
import styles from "./upload-failed.module.css";

/** Côté des deux icônes (332:676, 332:680). */
const ICON_SIZE = 16 as const;

export type UploadFailedProps = {
  readonly onRetry: () => void;
};

/**
 * Figma `UploadFailed` (332:674) : la ligne d'échec d'envoi d'une photo, sous le cadre —
 * « Upload failed. » et « Try again » (VEN-25, libellés exacts de VEN-18).
 */
export const UploadFailed: FC<UploadFailedProps> = ({ onRetry }) => {
  return (
    <p className={styles.uploadFailed} role="alert">
      <span className={styles.message}>
        <CircleAlert aria-hidden="true" size={ICON_SIZE} />
        Upload failed.
      </span>
      <button className={styles.retry} type="button" onClick={onRetry}>
        <RefreshCw aria-hidden="true" size={ICON_SIZE} />
        <span className={styles.retryLabel}>Try again</span>
      </button>
    </p>
  );
};
