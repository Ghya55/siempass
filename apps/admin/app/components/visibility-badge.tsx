import type { FC } from "react";
import { Lock, Users } from "lucide-react";
import styles from "./visibility-badge.module.css";

export type VisibilityBadgeProps = {
  visibility: "private" | "shared";
  label: string;
};

/* Figma `VisibilityBadge` (461:569) : qui voit un lead (LEAD-5, LEAD-6), pas un suivi
   commercial (LEAD-7). Cadenas en neutre, groupe en accent. */
export const VisibilityBadge: FC<VisibilityBadgeProps> = ({ visibility, label }) => {
  const Icone = visibility === "shared" ? Users : Lock;

  return (
    <span className={visibility === "shared" ? styles.shared : styles.private}>
      <Icone aria-hidden="true" size={14} />
      {label}
    </span>
  );
};
