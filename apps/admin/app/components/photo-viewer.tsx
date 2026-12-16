"use client";

import { useEffect, useRef, useState, type FC, type TouchEvent, type UIEvent } from "react";
import { Image as ImageIcon, X } from "lucide-react";
import styles from "./photo-viewer.module.css";

export type PhotoViewerPhoto = {
  /* Adresse signée ; `null` : l'icône seule. */
  readonly src: string | null;
  readonly alt: string;
};

export type PhotoViewerProps = {
  photos: readonly PhotoViewerPhoto[];
  /* La photo touchée sur la fiche ; `null` : la visionneuse est fermée. */
  openAt: number | null;
  onClose: () => void;
};

/* Un glissement vers le bas de plus de 80 px, plus vertical qu'horizontal, ferme la visionneuse. */
const GLISSEMENT_DE_FERMETURE_PX = 80;

/* Figma `PhotoViewer` (463:795) : une photo de lead en plein écran, lisible pour un menu
   photographié (LEAD-26). Glisser de côté pour la suivante (défilement natif aimanté), × ou
   glisser vers le bas pour fermer. Le zoom à deux doigts est celui du navigateur.
   Un `<dialog>` natif ouvert en modale : focus gardé dedans, Échap ferme. */
export const PhotoViewer: FC<PhotoViewerProps> = ({ photos, openAt, onClose }) => {
  const dialog = useRef<HTMLDialogElement | null>(null);
  const scene = useRef<HTMLDivElement | null>(null);
  const depart = useRef<{ x: number; y: number } | null>(null);
  const [courante, setCourante] = useState(0);

  useEffect(() => {
    const element = dialog.current;
    if (element === null) {
      return;
    }
    if (openAt !== null && !element.open) {
      element.showModal();
      setCourante(openAt);
      const largeur = scene.current?.clientWidth ?? 0;
      scene.current?.scrollTo({ left: openAt * largeur, behavior: "instant" });
    } else if (openAt === null && element.open) {
      element.close();
    }
  }, [openAt]);

  const suivreLeDefilement = (evenement: UIEvent<HTMLDivElement>): void => {
    const { scrollLeft, clientWidth } = evenement.currentTarget;
    if (clientWidth > 0) {
      setCourante(Math.round(scrollLeft / clientWidth));
    }
  };

  const debutDuToucher = (evenement: TouchEvent<HTMLDivElement>): void => {
    const doigt = evenement.touches[0];
    depart.current = evenement.touches.length === 1 && doigt !== undefined ? { x: doigt.clientX, y: doigt.clientY } : null;
  };

  const finDuToucher = (evenement: TouchEvent<HTMLDivElement>): void => {
    const doigt = evenement.changedTouches[0];
    const origine = depart.current;
    depart.current = null;
    if (origine === null || doigt === undefined) {
      return;
    }
    const versLeBas = doigt.clientY - origine.y;
    if (versLeBas > GLISSEMENT_DE_FERMETURE_PX && versLeBas > Math.abs(doigt.clientX - origine.x)) {
      onClose();
    }
  };

  return (
    <dialog
      aria-label="Photo"
      className={styles.photoViewer}
      onCancel={(evenement) => {
        evenement.preventDefault();
        onClose();
      }}
      ref={dialog}
    >
      <div className={styles.top}>
        <p className={styles.counter}>
          {Math.min(courante + 1, photos.length)} / {photos.length}
        </p>
        <button aria-label="Close" className={styles.close} onClick={onClose} type="button">
          <X aria-hidden="true" size={24} />
        </button>
      </div>
      <div
        className={styles.stage}
        onScroll={suivreLeDefilement}
        onTouchEnd={finDuToucher}
        onTouchStart={debutDuToucher}
        ref={scene}
      >
        {photos.map((photo, rang) => (
          <div className={styles.slide} key={`${rang}-${photo.alt}`}>
            {photo.src === null ? (
              <span className={styles.placeholder}>
                <ImageIcon aria-label={photo.alt} role="img" size={40} />
              </span>
            ) : (
              /* Adresse signée privée : pas d'optimiseur d'images (voir `LeadPhotoThumb`). */
              // eslint-disable-next-line @next/next/no-img-element
              <img alt={photo.alt} className={styles.photo} src={photo.src} />
            )}
          </div>
        ))}
      </div>
    </dialog>
  );
};
