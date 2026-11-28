import type { FC } from "react";
import styles from "./detail-item.module.css";

export type DetailItemProps = {
  label: string;
  value: string;
};

/* Figma `DetailItem` (332:666) : une donnée en lecture seule dans un panneau. */
export const DetailItem: FC<DetailItemProps> = ({ label, value }) => {
  return (
    <div className={styles.detailItem}>
      <span className={styles.label}>{label}</span>
      <span className={styles.value}>{value}</span>
    </div>
  );
};
