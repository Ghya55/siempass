"use client";

import { useState, type FC } from "react";
import type { ModeSelection } from "@siempass/db";
import { Button } from "@/app/components/button";
import { Field } from "@/app/components/field";
import { FormAlert } from "@/app/components/form-alert";
import { PickList, type PickItem } from "@/app/components/pick-list";
import { SidePanel } from "@/app/components/side-panel";
import { ValidityField } from "@/app/components/validity-field";
import { formatJourCourt } from "@/app/lib/dates";
import { PASTILLE_DE_L_ETAT_AFFICHE, type EtatAffiche } from "@/app/lib/etat";
import type { Choix, Offre } from "./offre";
import {
  SAISIE_VIDE,
  saisieDeLOffre,
  verifierSaisie,
  type ErreursOffre,
  type OffreEnvoyee,
  type SaisieOffre,
} from "./saisie-offre";

/* La fiche s'ouvre sur un pass existant, ou en création (bloc 3) : même formulaire. En création,
   aucune action sous l'en-tête ; une fois créé, « Publish » (brouillon) ou « Back to draft » (en
   ligne), en bouton secondaire. « Save » est la seule action principale, en pied. */
export type PassPanelMode =
  | { readonly kind: "creation" }
  | {
      readonly kind: "fiche";
      readonly offre: Offre;
      readonly etat: EtatAffiche;
      readonly onPublish: (offre: OffreEnvoyee) => void;
      readonly onBackToDraft: () => void;
    };

export type PassPanelProps = {
  mode: PassPanelMode;
  choix: Choix;
  /* Le jour courant au Cambodge, `AAAA-MM-JJ`, lu sur le serveur (CAT-21). */
  aujourdhui: string;
  enCours: boolean;
  /* CAT-25 : échec de l'enregistrement, en haut du formulaire (349:12110). */
  erreur: string | null;
  onSave: (offre: OffreEnvoyee) => void;
  onClose: () => void;
};

type Refus = { readonly erreurs: ErreursOffre; readonly alerte: string | null };

const SANS_REFUS: Refus = { erreurs: {}, alerte: null };

/* Fiche du pass, en panneau de droite (349:8192 création, 349:8887 brouillon, 349:9578 recherche,
   349:10160 en ligne, 349:10784 erreurs de publication, 349:11477 date passée, 349:12110 échec). */
export const PassPanel: FC<PassPanelProps> = ({ mode, choix, aujourdhui, enCours, erreur, onSave, onClose }) => {
  const [saisie, setSaisie] = useState<SaisieOffre>(() =>
    mode.kind === "creation" ? SAISIE_VIDE : saisieDeLOffre(mode.offre),
  );
  const [refus, setRefus] = useState<Refus>(SANS_REFUS);

  const modifier = (changement: Partial<SaisieOffre>): void => {
    setSaisie((precedente) => ({ ...precedente, ...changement }));
  };

  const basculer = (liste: "lieux" | "evenements", modeDeLaListe: ModeSelection, id: string): void => {
    setSaisie((precedente) => {
      const actuelle = precedente[liste][modeDeLaListe];
      const suivante = actuelle.includes(id) ? actuelle.filter((autre) => autre !== id) : [...actuelle, id];

      return { ...precedente, [liste]: { ...precedente[liste], [modeDeLaListe]: suivante } };
    });
  };

  /* CAT-12 : « Save » d'un brouillon exige le nom ; CAT-22 : d'un pass en ligne, tout le minimum.
     CAT-21 : « Publish » exige le minimum et une date fixe à venir. */
  const envoyer = (publier: boolean, ecrire: (offre: OffreEnvoyee) => void): void => {
    const enLigne = publier || (mode.kind === "fiche" && mode.offre.etat === "en ligne");
    const verification = verifierSaisie(saisie, enLigne ? "en ligne" : "brouillon", publier, aujourdhui);

    if (verification.statut === "refus") {
      setRefus({ erreurs: verification.erreurs, alerte: verification.alerte });
      return;
    }

    setRefus(SANS_REFUS);
    ecrire(verification.offre);
  };

  const { erreurs } = refus;
  const contenuManquant = erreurs.contenu !== undefined;

  return (
    <SidePanel
      actions={
        mode.kind === "creation" ? undefined : mode.offre.etat === "en ligne" ? (
          /* CAT-10 : retire le pass du site sans enregistrer la saisie en cours. */
          <Button disabled={enCours} label="Back to draft" onClick={mode.onBackToDraft} tone="secondary" />
        ) : (
          <Button
            disabled={enCours}
            label="Publish"
            onClick={() => {
              envoyer(true, mode.onPublish);
            }}
            tone="secondary"
          />
        )
      }
      closeLabel="Close"
      onClose={onClose}
      onSubmit={() => {
        envoyer(false, onSave);
      }}
      primaryAction={<Button disabled={enCours} label="Save" tone="primary" type="submit" />}
      /* FIGMA-MANQUANT: l'en-tête d'un pass terminé n'est pas maquetté ; il porte la pastille de sa
         carte (« Ended », CAT-20) plutôt que « Live ». */
      status={mode.kind === "creation" ? undefined : PASTILLE_DE_L_ETAT_AFFICHE[mode.etat]}
      title={mode.kind === "creation" ? "New pass" : mode.offre.nom}
    >
      {erreur !== null && <FormAlert message={erreur} />}
      {refus.alerte !== null && <FormAlert message={refus.alerte} />}
      <Field
        erreur={erreurs.nom ?? null}
        isOptional={false}
        kind="text"
        label="Name"
        name="nom"
        onChange={(nom) => {
          modifier({ nom });
        }}
        value={saisie.nom}
      />
      <Field
        erreur={erreurs.prix ?? null}
        isOptional={false}
        kind="text"
        label="Price (USD)"
        name="prix"
        onChange={(prix) => {
          modifier({ prix });
        }}
        value={saisie.prix}
      />
      <ValidityField
        mode={saisie.validiteMode}
        numberOfDays={saisie.nombreDeJours}
        numberOfDaysError={erreurs.nombreDeJours ?? null}
        onModeChange={(validiteMode) => {
          modifier({ validiteMode });
        }}
        onNumberOfDaysChange={(nombreDeJours) => {
          modifier({ nombreDeJours });
        }}
        onValidUntilChange={(valideJusquAu) => {
          modifier({ valideJusquAu });
        }}
        validUntil={saisie.valideJusquAu}
        validUntilError={erreurs.valideJusquAu ?? null}
      />
      <PickList
        allLabel="All venues"
        checkedByMode={saisie.lieux}
        errorMessage={null}
        hasError={contenuManquant}
        items={choix.lieux.map(
          (lieu): PickItem => ({
            id: lieu.id,
            name: lieu.nom,
            meta: null,
            isDraft: lieu.etat === "brouillon",
          }),
        )}
        label="Venues"
        mode={saisie.lieuxMode}
        onModeChange={(lieuxMode) => {
          modifier({ lieuxMode });
        }}
        onToggle={(id) => {
          basculer("lieux", saisie.lieuxMode, id);
        }}
        selectedLabel="Selected venues"
      />
      <PickList
        allLabel="All events"
        checkedByMode={saisie.evenements}
        errorMessage={erreurs.contenu ?? null}
        hasError={contenuManquant}
        items={choix.evenements.map(
          (evenement): PickItem => ({
            id: evenement.id,
            name: evenement.nom,
            meta: formatJourCourt(evenement.jour),
            isDraft: false,
          }),
        )}
        label="Events"
        mode={saisie.evenementsMode}
        onModeChange={(evenementsMode) => {
          modifier({ evenementsMode });
        }}
        onToggle={(id) => {
          basculer("evenements", saisie.evenementsMode, id);
        }}
        selectedLabel="Selected events"
      />
    </SidePanel>
  );
};
