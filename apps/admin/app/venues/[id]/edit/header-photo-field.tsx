"use client";

import { memo, type FC } from "react";
import type { HeaderPhoto } from "./article";
import { Image as ImageIcon, LoaderCircle, Pencil } from "lucide-react";
import { IconButton } from "../../../components/icon-button";
import { UploadFailed } from "./upload-failed";
import { usePhotoPicker } from "./use-photo-picker";
import styles from "./header-photo-field.module.css";

/** Côtés de l'icône du cadre vide (336:1128), du crayon (300:643) et de l'indicateur (336:1140). */
const FRAME_ICON_SIZE = 24 as const;
const PENCIL_SIZE = 16 as const;
const LOADER_SIZE = 24 as const;

export type HeaderPhotoFieldProps = {
  readonly headerPhoto: HeaderPhoto;
  readonly onPick: (file: File) => void;
  readonly onRetry: () => void;
};

/**
 * Figma `HeaderPhotoField` (336:1161). La variante `state` (empty, filled, uploading, uploadFailed)
 * n'est pas une prop : elle se déduit de la photo et de son envoi, pour qu'aucun état impossible ne
 * s'écrive. Le cadre a le ratio 3:2 de l'en-tête de la fiche publique (VEN-14), en plus petit
 * (288 × 192 contre 390 × 260) ; le crayon est hors du cadre, à droite.
 */
export const HeaderPhotoField: FC<HeaderPhotoFieldProps> = memo(function HeaderPhotoField({
  headerPhoto,
  onPick,
  onRetry,
}) {
  const picker = usePhotoPicker(onPick);
  const { url, upload } = headerPhoto;
  // state=uploading (336:1131) : la photo s'atténue, l'indicateur tourne au centre.
  // FIGMA-MANQUANT: le premier envoi (cadre vide, pas encore de photo) n'est dessiné ni en cours ni
  // en échec ; le cadre vide tient la place de la photo, avec le même indicateur ou la même ligne.
  const isUploading = upload.status === "uploading";
  // Sans fichier gardé (premier envoi jamais lancé), « Try again » rouvre le sélecteur.
  const retry = upload.status === "failed" ? onRetry : picker.open;

  return (
    <div className={styles.headerPhotoField}>
      <input {...picker.inputProps} />
      <div className={styles.row}>
        <div className={styles.photoWrap} aria-busy={isUploading}>
          {url === null ? (
            <button className={styles.empty} type="button" onClick={picker.open} data-uploading={isUploading}>
              <ImageIcon aria-hidden="true" className={styles.emptyIcon} size={FRAME_ICON_SIZE} />
              Add photo
            </button>
          ) : (
            // eslint-disable-next-line @next/next/no-img-element -- même parti que VenuePhoto : la photo vient du bucket Supabase, hôte non déclaré à next/image.
            <img className={styles.photo} src={url} alt="" data-uploading={isUploading} />
          )}
          {isUploading ? <LoaderCircle aria-hidden="true" className={styles.loader} size={LOADER_SIZE} /> : null}
        </div>
        {url === null ? null : (
          /* Le crayon n'a pas de libellé dans le Figma : nom accessible « Change photo », non affiché. */
          <IconButton icon={<Pencil aria-hidden="true" size={PENCIL_SIZE} />} label="Change photo" onClick={picker.open} />
        )}
      </div>
      {upload.status === "failed" ? <UploadFailed onRetry={retry} /> : null}
    </div>
  );
});
