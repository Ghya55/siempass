import type { FC } from "react";
import { VisibilityBadge } from "./visibility-badge";
import styles from "./lead-byline.module.css";

export type LeadBylineProps = {
  /* « Added by <prénom> · <date> » (LEAD-9). */
  text: string;
  visibility: "private" | "shared";
};

/* Figma `LeadByline` (462:773) : l'auteur, la date et la visibilité d'un lead. */
export const LeadByline: FC<LeadBylineProps> = ({ text, visibility }) => {
  return (
    <div className={styles.leadByline}>
      <p className={styles.text}>{text}</p>
      <VisibilityBadge label={visibility === "shared" ? "Shared" : "Private"} visibility={visibility} />
    </div>
  );
};
