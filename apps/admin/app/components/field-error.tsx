import type { FC } from "react";
import { CircleAlert } from "lucide-react";
import styles from "./field-error.module.css";

export type FieldErrorProps = {
  message: string;
};

/* Figma `FieldError` (332:662) : message d'erreur sous un champ, ou sous un bloc qui n'est pas un
   `Field` (CAT-21). */
export const FieldError: FC<FieldErrorProps> = ({ message }) => {
  return (
    <p className={styles.fieldError}>
      <CircleAlert aria-hidden="true" className={styles.icon} size={16} />
      {message}
    </p>
  );
};
