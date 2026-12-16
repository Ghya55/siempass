"use client";

import { useRef, type ChangeEvent, type FC, type ReactNode } from "react";
import { Camera } from "lucide-react";
import { Button } from "./button";
import { FieldError } from "./field-error";
import styles from "./lead-photos-field.module.css";

export type LeadPhotosFieldProps = {
  /* Les vignettes (`LeadPhotoThumb`), dans l'ordre d'ajout. */
  children: ReactNode;
  /* « Add photo » disparaît à cinq photos (LEAD-16). */
  canAdd: boolean;
  /* Les fichiers choisis, tels que le téléphone les donne. */
  onAdd: (fichiers: File[]) => void;
  hint: string;
  /* hasError : « Only 5 photos per lead. » quand plus de photos ont été choisies d'un coup. */
  error: string | null;
};

/* Figma `LeadPhotosField` (462:772) : « Photos » du formulaire d'un lead (LEAD-4, LEAD-16,
   LEAD-17). « Add photo » ouvre le choix natif du téléphone, appareil photo ou galerie (le
   choix de fichier sur ordinateur) : un champ fichier sans `capture`, qui laisse les deux. */
export const LeadPhotosField: FC<LeadPhotosFieldProps> = ({ children, canAdd, onAdd, hint, error }) => {
  const champ = useRef<HTMLInputElement | null>(null);

  const choisir = (evenement: ChangeEvent<HTMLInputElement>): void => {
    const fichiers = [...(evenement.currentTarget.files ?? [])];
    /* Vidé après chaque choix : la même photo choisie deux fois repart. */
    evenement.currentTarget.value = "";
    if (fichiers.length > 0) {
      onAdd(fichiers);
    }
  };

  return (
    <div className={styles.leadPhotosField}>
      <span className={styles.label}>Photos</span>
      {/* `photos` (462:629) : vide, la rangée ne prend aucune place. */}
      <div className={styles.photos}>{children}</div>
      {canAdd && (
        <>
          <Button
            icon={<Camera aria-hidden="true" size={16} />}
            label="Add photo"
            onClick={() => {
              champ.current?.click();
            }}
            tone="secondary"
          />
          <input accept="image/*" hidden multiple onChange={choisir} ref={champ} type="file" />
        </>
      )}
      <p className={styles.hint}>{hint}</p>
      {error !== null && <FieldError message={error} />}
    </div>
  );
};
