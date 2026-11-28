import Link from "next/link";
import type { FC } from "react";
import styles from "./venue-filter-bar.module.css";

export type VenueFilterBarProps = {
  /* « Partner: <prénom> <nom> » (VEN-15). */
  filterLabel: string;
  /* La page Venues sans filtre. */
  showAllHref: string;
};

/* Figma `VenueFilterBar` (332:670) : filtre de la page Venues sur un partenaire (VEN-15). Se
   place sous `PageHeader`. */
export const VenueFilterBar: FC<VenueFilterBarProps> = ({ filterLabel, showAllHref }) => {
  return (
    <div className={styles.venueFilterBar}>
      <span className={styles.filter}>{filterLabel}</span>
      <Link className={styles.link} href={showAllHref}>
        Show all venues
      </Link>
    </div>
  );
};
