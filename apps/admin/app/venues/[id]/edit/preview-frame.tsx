import type { FC, ReactNode } from "react";
import styles from "./preview-frame.module.css";

export type PreviewFrameProps = {
  /** Slot `screen` : l'écran du site, 390 × 844, qui défile dans le téléphone. */
  readonly children: ReactNode;
};

/**
 * Figma `PreviewFrame` (300:748) : le libellé « Preview » et un téléphone de 414 × 868. Le boîtier
 * est aux couleurs du back-office ; l'écran est un îlot « site » (`data-theme-scope="site"`) : il
 * garde les couleurs du site, identiques en clair et en sombre.
 */
export const PreviewFrame: FC<PreviewFrameProps> = ({ children }) => {
  return (
    <aside className={styles.previewFrame} aria-labelledby="preview-label">
      <p id="preview-label" className={styles.label}>
        Preview
      </p>
      <div className={styles.phone}>
        <div className={styles.screen} data-theme-scope="site">
          {children}
        </div>
      </div>
    </aside>
  );
};
