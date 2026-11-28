"use client";

import { useState, type FC } from "react";
import { Button } from "@/app/components/button";
import { Field } from "@/app/components/field";
import { FormAlert } from "@/app/components/form-alert";
import { SidePanel } from "@/app/components/side-panel";
import {
  champsManquants,
  erreursDesChamps,
  saisieDeLArtiste,
  SAISIE_VIDE,
  type Artiste,
  type ErreursSaisie,
  type SaisieArtiste,
} from "./artiste";
import { DeleteButton } from "./delete-button";

/* La fiche s'ouvre sur un artiste existant, ou en création (ART-4) : même formulaire. */
export type ArtistPanelMode =
  | { readonly kind: "creation" }
  | { readonly kind: "fiche"; readonly artiste: Artiste; readonly onDelete: () => void };

export type ArtistPanelProps = {
  mode: ArtistPanelMode;
  enCours: boolean;
  /* Échec de l'enregistrement ou de la suppression : affiché en haut du formulaire. */
  erreur: string | null;
  onSave: (saisie: SaisieArtiste) => void;
  onClose: () => void;
};

/* Fiche de l'artiste, en panneau de droite (350:725 création, 350:1071 fiche, 350:1406 champs
   requis, 350:1750 échec, 350:2382 suppression). « Save » en action principale du pied ; sur une
   fiche, « Delete » en action secondaire, à gauche. */
export const ArtistPanel: FC<ArtistPanelProps> = ({ mode, enCours, erreur, onSave, onClose }) => {
  const [saisie, setSaisie] = useState<SaisieArtiste>(() =>
    mode.kind === "creation" ? SAISIE_VIDE : saisieDeLArtiste(mode.artiste),
  );
  const [erreurs, setErreurs] = useState<ErreursSaisie>({});

  const champ = (nom: keyof SaisieArtiste) => ({
    name: nom,
    value: saisie[nom],
    onChange: (valeur: string): void => {
      setSaisie((precedente) => ({ ...precedente, [nom]: valeur }));
    },
  });

  /* ART-1 : un champ obligatoire vide empêche l'enregistrement et porte son message. */
  const envoyer = (): void => {
    const manquants = champsManquants(saisie);

    setErreurs(erreursDesChamps(manquants));

    if (manquants.length === 0) {
      onSave(saisie);
    }
  };

  return (
    <SidePanel
      closeLabel="Close"
      onClose={onClose}
      onSubmit={envoyer}
      primaryAction={<Button disabled={enCours} label="Save" tone="primary" type="submit" />}
      secondaryAction={
        mode.kind === "fiche" ? <DeleteButton disabled={enCours} onDelete={mode.onDelete} size="md" /> : undefined
      }
      subtitle={mode.kind === "creation" ? undefined : mode.artiste.categorie}
      title={mode.kind === "creation" ? "New artist" : mode.artiste.nom}
    >
      {erreur !== null && <FormAlert message={erreur} />}
      <Field {...champ("nom")} erreur={erreurs.nom ?? null} isOptional={false} kind="text" label="Name" />
      <Field
        {...champ("categorie")}
        erreur={erreurs.categorie ?? null}
        isOptional={false}
        kind="text"
        label="Category"
      />
      <Field {...champ("reseau_social")} erreur={null} isOptional kind="text" label="Instagram or social link" />
    </SidePanel>
  );
};
