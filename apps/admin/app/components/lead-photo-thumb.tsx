"use client";

import type { FC } from "react";
import { CircleAlert, Image as ImageIcon, LoaderCircle, X } from "lucide-react";
import styles from "./lead-photo-thumb.module.css";

type LeadPhotoThumbCommun = {
  /* La croix du formulaire (absente sur la fiche). Son nom accessible. */
  remove?: { readonly label: string; readonly onRemove: () => void };
};

export type LeadPhotoThumbProps = LeadPhotoThumbCommun &
  (
    | {
        state: "filled";
        /* L'adresse de la photo ; `null` si elle n'a pas pu être obtenue : l'icône seule. */
        src: string | null;
        alt: string;
        /* Un toucher l'agrandit (fiche). Absent : la vignette ne réagit pas (formulaire). */
        onOpen?: () => void;
      }
    | { state: "uploading" }
    | { state: "uploadFailed"; onRetry: () => void }
  );

/* Figma `LeadPhotoThumb` (461:645) : une photo d'un lead, 104 px (LEAD-4, LEAD-17). Dans la
   maquette la photo est une icône nommée par `subject` ; ici c'est la photo elle-même. La croix
   fait 26 px à l'œil et 44 px au doigt (description du composant). */
export const LeadPhotoThumb: FC<LeadPhotoThumbProps> = (props) => {
  return (
    <div className={`${styles.leadPhotoThumb} ${styles[props.state]}`}>
      {props.state === "filled" && <Photo {...props} />}
      {props.state === "uploading" && (
        <>
          <LoaderCircle aria-hidden="true" className={styles.spinner} size={20} />
          <p className={styles.message}>Uploading…</p>
        </>
      )}
      {props.state === "uploadFailed" && (
        <>
          <CircleAlert aria-hidden="true" size={18} />
          <p className={styles.message}>Upload failed.</p>
          <button className={styles.retry} onClick={props.onRetry} type="button">
            Try again
          </button>
        </>
      )}
      {props.remove !== undefined && (
        <button aria-label={props.remove.label} className={styles.remove} onClick={props.remove.onRemove} type="button">
          <X aria-hidden="true" size={14} />
        </button>
      )}
    </div>
  );
};

type PhotoProps = Extract<LeadPhotoThumbProps, { state: "filled" }>;

const Photo: FC<PhotoProps> = ({ src, alt, onOpen }) => {
  const image =
    src === null ? (
      <ImageIcon aria-label={alt} role="img" size={22} />
    ) : (
      /* Une adresse signée de Storage, privée : elle ne passe pas par l'optimiseur d'images de
         Next, qui la garderait en cache sur Vercel (LEAD-12). */
      // eslint-disable-next-line @next/next/no-img-element
      <img alt={alt} className={styles.image} src={src} />
    );

  if (onOpen === undefined) {
    return image;
  }

  return (
    <button className={styles.open} onClick={onOpen} type="button">
      {image}
    </button>
  );
};
