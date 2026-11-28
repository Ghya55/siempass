import type { FC } from "react";
import { Check } from "lucide-react";
import styles from "./count-pill.module.css";

export type CountPillProps = {
  count: number;
};

/* Figma `CountPill` (332:658) : le nombre d'éléments cochés d'une `PickList`. Toujours visible,
   0 compris. */
export const CountPill: FC<CountPillProps> = ({ count }) => {
  return (
    <span aria-label={`${count} checked`} className={styles.countPill}>
      <Check aria-hidden="true" size={12} />
      {count}
    </span>
  );
};
