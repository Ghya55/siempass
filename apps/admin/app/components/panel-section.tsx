import type { FC, ReactNode } from "react";
import styles from "./panel-section.module.css";

export type PanelSectionProps = {
  title: string;
  /* Absente : `hasDescription=false`. */
  description?: string;
  /* Slot `items` : des `DetailItem` ou des `Field`. */
  children: ReactNode;
};

/* Figma `PanelSection` (338:824) : groupe titré dans un `SidePanel` ou un `Dialog`. */
export const PanelSection: FC<PanelSectionProps> = ({ title, description, children }) => {
  return (
    <section className={styles.panelSection}>
      <div className={styles.heading}>
        <h3 className={styles.title}>{title}</h3>
        {description !== undefined && <p className={styles.description}>{description}</p>}
      </div>
      <div className={styles.items}>{children}</div>
    </section>
  );
};
