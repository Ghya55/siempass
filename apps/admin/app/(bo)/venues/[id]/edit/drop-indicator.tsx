import type { FC } from "react";
import styles from "./drop-indicator.module.css";

/* Figma `DropIndicator` (332:669) : où le bloc déplacé sera déposé. */
export const DropIndicator: FC = () => {
  return <div aria-hidden="true" className={styles.dropIndicator} />;
};
