"use client";

import { useCallback, useEffect, useId, useState, type FC } from "react";
import { Button } from "@/app/components/button";
import { Dialog } from "@/app/components/dialog";
import { DialogOverlay } from "@/app/components/dialog-overlay";
import { FormAlert } from "@/app/components/form-alert";
import { useLeaveGuard } from "../venues/[id]/edit/use-leave-guard";
import { ChampsDuLead } from "./champs-du-lead";
import { useOccupationSignalee, type SaisieDansLaFeuille } from "./contenu-de-la-feuille";
import type { LeadPanelMode } from "./lead-panel";
import { useAbandonConfie } from "./use-abandon-confie";
import { useFormulaireDuLead, VALEURS_D_UN_NOUVEAU_LEAD, valeursDuLead } from "./use-formulaire-du-lead";
import type { AbandonDuPanneau } from "./use-panneau-des-leads";
import { usePhotosDuLead } from "./use-photos-du-lead";
import styles from "./leads.module.css";

export type FormulaireDeLaFeuilleProps = SaisieDansLaFeuille & {
  mode: LeadPanelMode;
  /* L'identifiant du `<form>` : le « Save » du pied de la sheet l'envoie. */
  idDuFormulaire: string;
  /* « Save » a réussi. */
  onSaved: () => void;
  /* Le lead n'existe plus (LEAD-21), après le message. */
  onGone: () => void;
  /* Ferme la sheet, sans question. */
  fermer: () => void;
  inscrireAbandon: (abandon: AbandonDuPanneau | null) => void;
};

/* Largeur de la boîte « Discard changes? » relevée sur 466:993 : l'écran moins 24 px de chaque côté. */
const LARGEUR_DE_LA_BOITE = 342;

/* LEAD-21 : « This lead no longer exists. » au « Save », puis retour à la liste.
   SPEC-MANQUANTE: le délai entre le message et le retour n'est pas dit ; attend Ghya. */
const RETOUR_APRES_SUPPRESSION_MS = 2500;

const AUCUNE_PHOTO: [] = [];

/* Le corps de la sheet « New lead » (bloc 3 : 521:3020 vide, 522:3244 clavier ouvert, 522:3491
   avec photos, 522:3636 « Discard changes? ») et « Edit lead » (522:3985), même formulaire. La
   sheet s'ouvre sans curseur dans « Name » (pas de clavier) : on peut commencer par coller le lien.
   Photo en envoi, envoi échoué, 5 photos, échec d'enregistrement : non redessinés en sheet, mêmes
   corps qu'avant (466:575, 466:688, 466:780, 466:910). LEAD-19 : la croix ou le retour, avec une
   saisie non enregistrée, demandent « Discard changes? » ; « Discard » ramène à la liste. */
export const FormulaireDeLaFeuille: FC<FormulaireDeLaFeuilleProps> = ({
  mode,
  idDuFormulaire,
  onSaved,
  onGone,
  fermer,
  inscrireAbandon,
  inscrireFermeture,
  signalerOccupation,
}) => {
  const idDuChamp = useId();
  const leadId = mode.kind === "creation" ? mode.leadId : mode.fiche.lead.id;
  const [initiales] = useState(() =>
    mode.kind === "creation" ? VALEURS_D_UN_NOUVEAU_LEAD : valeursDuLead(mode.fiche.lead),
  );
  const photos = usePhotosDuLead(leadId, mode.kind === "creation" ? AUCUNE_PHOTO : mode.fiche.photos);
  const formulaire = useFormulaireDuLead({
    leadId,
    mode: mode.kind === "creation" ? "creation" : "modification",
    initiales,
    photos,
  });
  const sortie = useLeaveGuard(formulaire.estModifie && !formulaire.enCours);
  const [supprime, setSupprime] = useState(false);
  useAbandonConfie(photos.abandonner, inscrireAbandon);
  useOccupationSignalee(formulaire.enCours || photos.envoiEnCours || supprime, signalerOccupation);

  const { askToLeave } = sortie;
  const retenir = formulaire.estModifie && !supprime;
  const demanderFermeture = useCallback(() => {
    if (retenir) {
      askToLeave(fermer);
      return;
    }
    fermer();
  }, [askToLeave, fermer, retenir]);

  useEffect(() => {
    inscrireFermeture(demanderFermeture);

    return () => {
      inscrireFermeture(null);
    };
  }, [demanderFermeture, inscrireFermeture]);

  useEffect(() => {
    if (!supprime) {
      return;
    }
    const minuterie = window.setTimeout(onGone, RETOUR_APRES_SUPPRESSION_MS);

    return () => {
      window.clearTimeout(minuterie);
    };
  }, [onGone, supprime]);

  const enregistrer = async (): Promise<void> => {
    const resultat = await formulaire.enregistrer();
    if (resultat === null) {
      return;
    }
    if (resultat.statut === "inaccessible" && resultat.raison === "supprime") {
      setSupprime(true);
      return;
    }
    if (resultat.statut === "ok") {
      onSaved();
    }
  };

  return (
    <>
      <form
        className={styles.formulaire}
        id={idDuFormulaire}
        noValidate
        onSubmit={(evenement) => {
          evenement.preventDefault();
          if (!formulaire.enCours && !photos.envoiEnCours && !supprime) {
            void enregistrer();
          }
        }}
      >
        {formulaire.alerte !== null && <FormAlert message={formulaire.alerte} />}
        <ChampsDuLead formulaire={formulaire} idDuChamp={idDuChamp} nomAuFocus={false} photos={photos} />
      </form>
      <DialogOverlay isOpen={sortie.isAsking} labelledBy={`${idDuChamp}-discard`} onDismiss={sortie.cancelLeave}>
        <Dialog
          onSubmit={sortie.confirmLeave}
          primaryAction={<Button label="Discard" tone="primary" type="submit" />}
          secondaryAction={<Button label="Keep editing" onClick={sortie.cancelLeave} tone="secondary" />}
          title="Discard changes?"
          titleId={`${idDuChamp}-discard`}
          width={LARGEUR_DE_LA_BOITE}
        />
      </DialogOverlay>
    </>
  );
};
