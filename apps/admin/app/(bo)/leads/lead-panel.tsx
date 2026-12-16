"use client";

import { useEffect, useId, useRef, useState, type FC } from "react";
import { Lock, Trash, Users } from "lucide-react";
import { Button } from "@/app/components/button";
import { Dialog } from "@/app/components/dialog";
import { DialogOverlay } from "@/app/components/dialog-overlay";
import { FormAlert } from "@/app/components/form-alert";
import { LeadByline } from "@/app/components/lead-byline";
import { SidePanel } from "@/app/components/side-panel";
import { formatJourCourtInstant } from "@/app/lib/dates";
import { ChampsDuLead } from "./champs-du-lead";
import { changerLaVisibilite, supprimerLeLead } from "./enregistrer-le-lead";
import { AUTEUR_INCONNU } from "./lead";
import type { FicheDuLead } from "./leads-serveur";
import { useActionDuLead } from "./use-action-du-lead";
import { useFormulaireDuLead, VALEURS_D_UN_NOUVEAU_LEAD, valeursDuLead } from "./use-formulaire-du-lead";
import type { AbandonDuPanneau } from "./use-panneau-des-leads";
import { usePhotosDuLead } from "./use-photos-du-lead";

export type LeadPanelMode =
  | { readonly kind: "creation"; readonly leadId: string }
  | { readonly kind: "fiche"; readonly fiche: FicheDuLead };

export type LeadPanelProps = {
  mode: LeadPanelMode;
  onClose: () => void;
  /* « Save » a réussi. */
  onSaved: () => void;
  /* La visibilité a changé : le tableau se relit. */
  onVisibilityChanged: () => void;
  /* Le lead n'existe plus pour ce compte (supprimé ici, ou ailleurs, ou rendu privé). */
  onGone: () => void;
  /* Le panneau confie à la page de quoi abandonner sa saisie quand elle le ferme ou en ouvre un
     autre. */
  inscrireAbandon: (abandon: AbandonDuPanneau | null) => void;
};

/* Largeur de « Delete this lead? » : FIGMA-MANQUANT, la confirmation n'est dessinée qu'au
   téléphone (467:1235) ; même boîte au bureau. */
const LARGEUR_DE_LA_BOITE = 342;

/* LEAD-21 : « This lead no longer exists. » au « Save », puis retour au tableau, au même rythme
   qu'au téléphone (`lead-form-screen.tsx`). */
const FERMETURE_APRES_SUPPRESSION_MS = 2500;

const AUCUNE_PHOTO: [] = [];

/* Le panneau d'un lead au bureau (bloc 5 : 467:5363 lead partagé vu par l'auteur, 467:5889
   création). Les champs se modifient sur place, « Save » est en pied ; les actions de LEAD-6 sont
   en haut, absentes en création et pour qui n'est pas l'auteur. Fermer ne demande rien (LEAD-19).
   LEAD-27 : ni « Convert to venue » ni « Convert to partner », sous aucune forme ; le cadre
   pointillé « NOT IN V1 » du Figma (`_NotInV1`, 462:779) est une annotation, pas un composant. */
export const LeadPanel: FC<LeadPanelProps> = ({
  mode,
  onClose,
  onSaved,
  onVisibilityChanged,
  onGone,
  inscrireAbandon,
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
  const action = useActionDuLead(onGone);
  /* LEAD-6 : la visibilité change sur place, sans relire la fiche (la saisie en cours reste). */
  const [partage, setPartage] = useState(mode.kind === "fiche" && mode.fiche.lead.partage);
  const [suppressionDemandee, setSuppressionDemandee] = useState(false);
  const [supprime, setSupprime] = useState(false);
  useAbandonConfie(photos.abandonner, inscrireAbandon);

  useEffect(() => {
    if (!supprime) {
      return;
    }
    const minuterie = window.setTimeout(onGone, FERMETURE_APRES_SUPPRESSION_MS);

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

  const changerVisibilite = (nouveauPartage: boolean): void => {
    void action.agir(
      () => changerLaVisibilite(leadId, nouveauPartage),
      () => {
        setPartage(nouveauPartage);
        onVisibilityChanged();
      },
    );
  };

  const supprimer = (): void => {
    setSuppressionDemandee(false);
    void action.agir(() => supprimerLeLead(leadId), onGone);
  };

  const occupe = action.enCours || formulaire.enCours;
  const alerte = action.alerte ?? formulaire.alerte;

  return (
    <>
      <SidePanel
        actions={
          mode.kind === "fiche" && mode.fiche.estAuteur ? (
            <>
              {partage ? (
                <Button
                  disabled={occupe}
                  icon={<Lock aria-hidden="true" size={16} />}
                  label="Make private"
                  onClick={() => {
                    changerVisibilite(false);
                  }}
                  tone="secondary"
                />
              ) : (
                <Button
                  disabled={occupe}
                  icon={<Users aria-hidden="true" size={16} />}
                  label="Share with team"
                  onClick={() => {
                    changerVisibilite(true);
                  }}
                  tone="secondary"
                />
              )}
              <Button
                disabled={occupe}
                icon={<Trash aria-hidden="true" size={16} />}
                label="Delete"
                onClick={() => {
                  setSuppressionDemandee(true);
                }}
                tone="secondary"
              />
            </>
          ) : undefined
        }
        closeLabel="Close"
        onClose={onClose}
        onSubmit={() => {
          void enregistrer();
        }}
        primaryAction={
          <Button
            disabled={occupe || photos.envoiEnCours || supprime}
            label="Save"
            tone="primary"
            type="submit"
          />
        }
        title={mode.kind === "creation" ? "New lead" : mode.fiche.lead.nom}
      >
        {/* FIGMA-MANQUANT: aucun échec d'enregistrement ni d'action dessiné dans le panneau.
            `FormAlert` en tête, comme le formulaire du téléphone (466:910). */}
        {alerte !== null && <FormAlert message={alerte} />}
        {mode.kind === "fiche" && (
          <LeadByline
            text={`Added by ${mode.fiche.auteur ?? AUTEUR_INCONNU} · ${formatJourCourtInstant(mode.fiche.lead.created_at)}`}
            visibility={partage ? "shared" : "private"}
          />
        )}
        <ChampsDuLead
          formulaire={formulaire}
          idDuChamp={idDuChamp}
          nomAuFocus={mode.kind === "creation"}
          photos={photos}
        />
      </SidePanel>
      <DialogOverlay
        isOpen={suppressionDemandee}
        labelledBy={`${idDuChamp}-delete`}
        onDismiss={() => {
          setSuppressionDemandee(false);
        }}
      >
        <Dialog
          description="Its notes and photos will be deleted. This can't be undone."
          onSubmit={supprimer}
          primaryAction={<Button label="Delete" tone="danger" type="submit" />}
          secondaryAction={
            <Button
              label="Cancel"
              onClick={() => {
                setSuppressionDemandee(false);
              }}
              tone="secondary"
            />
          }
          title="Delete this lead?"
          titleId={`${idDuChamp}-delete`}
          width={LARGEUR_DE_LA_BOITE}
        />
      </DialogOverlay>
    </>
  );
};

/* Le panneau confie à la page la dernière version de son abandon (les photos envoyées changent),
   et la reprend en disparaissant. La page l'appelle elle-même au bon moment : un effet de
   démontage ne saurait pas si la saisie vient d'être enregistrée. */
function useAbandonConfie(abandonner: AbandonDuPanneau, inscrireAbandon: (abandon: AbandonDuPanneau | null) => void): void {
  const dernier = useRef(abandonner);

  useEffect(() => {
    dernier.current = abandonner;
  }, [abandonner]);

  useEffect(() => {
    inscrireAbandon(() => dernier.current());

    return () => {
      inscrireAbandon(null);
    };
  }, [inscrireAbandon]);
}
