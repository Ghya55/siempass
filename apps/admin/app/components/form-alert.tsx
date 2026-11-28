import type { FC } from "react";
import { CircleAlert } from "lucide-react";
import styles from "./form-alert.module.css";

export type FormAlertProps = {
  message: string;
};

/* Figma `FormAlert` (284:637) : l'échec d'un enregistrement, en haut d'un formulaire. */
export const FormAlert: FC<FormAlertProps> = ({ message }) => {
  return (
    <p className={styles.alerte} role="alert">
      <CircleAlert aria-hidden="true" className={styles.icone} size={18} />
      {message}
    </p>
  );
};
