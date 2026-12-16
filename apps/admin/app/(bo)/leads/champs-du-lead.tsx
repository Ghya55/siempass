"use client";

import type { FC } from "react";
import { Field } from "@/app/components/field";
import { LeadPhotoThumb } from "@/app/components/lead-photo-thumb";
import { LeadPhotosField } from "@/app/components/lead-photos-field";
import { LeadTypePicker } from "@/app/components/lead-type-picker";
import { PHOTOS_PAR_LEAD, TEXTES } from "./lead";
import type { FormulaireDuLead } from "./use-formulaire-du-lead";
import type { PhotoDuFormulaire, PhotosDuLead } from "./use-photos-du-lead";

export type ChampsDuLeadProps = {
  formulaire: FormulaireDuLead;
  photos: PhotosDuLead;
  /* Préfixe des noms de champs (`useId` de l'écran). */
  idDuChamp: string;
  /* Le curseur est dans « Name » à l'ouverture (création, bloc 3). */
  nomAuFocus: boolean;
};

/* Les champs d'un lead, dans l'ordre du bloc 1 : le formulaire du téléphone (bloc 3, « Edit lead »)
   et le panneau du bureau (bloc 5, 467:5363, 467:5889) sont les mêmes. Mise en page seulement :
   le formulaire qui les entoure appartient à l'écran. */
export const ChampsDuLead: FC<ChampsDuLeadProps> = ({ formulaire, photos, idDuChamp, nomAuFocus }) => {
  return (
    <>
      <Field
        autoFocus={nomAuFocus}
        erreur={formulaire.erreurs.nom}
        isOptional={false}
        kind="text"
        label="Name"
        name={`${idDuChamp}-name`}
        onChange={(nom) => {
          formulaire.changer("nom", nom);
        }}
        value={formulaire.valeurs.nom}
      />
      <LeadTypePicker
        name={`${idDuChamp}-type`}
        onChange={(type) => {
          formulaire.changer("type", type);
        }}
        selected={formulaire.valeurs.type}
      />
      <Field
        erreur={formulaire.erreurs.lienMaps}
        inputMode="url"
        isOptional={false}
        kind="text"
        label="Google Maps link"
        name={`${idDuChamp}-maps`}
        onChange={(lien) => {
          formulaire.changer("lienMaps", lien);
        }}
        placeholder="Paste a link"
        value={formulaire.valeurs.lienMaps}
      />
      <Field
        erreur={null}
        isOptional={false}
        kind="multiline"
        label="Notes"
        name={`${idDuChamp}-notes`}
        onChange={(notes) => {
          formulaire.changer("notes", notes);
        }}
        value={formulaire.valeurs.notes}
      />
      <LeadPhotosField
        canAdd={photos.photos.length < PHOTOS_PAR_LEAD}
        error={photos.tropDePhotos ? TEXTES.tropDePhotos : null}
        hint="Up to 5 photos"
        onAdd={photos.ajouter}
      >
        {photos.photos.map((photo, rang) => (
          <VignetteDuFormulaire
            key={photo.cle}
            onRemove={() => {
              photos.retirer(photo.cle);
            }}
            onRetry={() => {
              photos.reessayer(photo.cle);
            }}
            photo={photo}
            rang={rang}
          />
        ))}
      </LeadPhotosField>
    </>
  );
};

type VignetteDuFormulaireProps = {
  photo: PhotoDuFormulaire;
  rang: number;
  onRemove: () => void;
  onRetry: () => void;
};

const VignetteDuFormulaire: FC<VignetteDuFormulaireProps> = ({ photo, rang, onRemove, onRetry }) => {
  const remove = { label: `Remove photo ${rang + 1}`, onRemove };

  switch (photo.etat) {
    case "prete":
      return <LeadPhotoThumb alt={`Photo ${rang + 1}`} remove={remove} src={photo.apercu} state="filled" />;
    case "envoi":
      return <LeadPhotoThumb remove={remove} state="uploading" />;
    case "echec":
      return <LeadPhotoThumb onRetry={onRetry} remove={remove} state="uploadFailed" />;
    default:
      return assertNever(photo);
  }
};

function assertNever(valeur: never): never {
  throw new Error(`Cas non traité : ${JSON.stringify(valeur)}`);
}
