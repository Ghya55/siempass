import type { FC } from "react";
import { Check } from "lucide-react";
import styles from "./checkbox.module.css";

export type CheckboxProps = {
  checked: boolean;
};

/* Figma `Checkbox` (332:641) : la case de 18 px d'une `PickRow`. C'est le dessin seul : la case
   native, qui porte le clavier et les lecteurs d'écran, est dans la ligne qui l'emploie. */
export const Checkbox: FC<CheckboxProps> = ({ checked }) => {
  return (
    <span aria-hidden="true" className={checked ? styles.checkboxChecked : styles.checkbox}>
      {checked && <Check size={14} />}
    </span>
  );
};
