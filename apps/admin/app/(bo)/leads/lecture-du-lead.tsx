"use client";

import { useId, useState, type FC } from "react";
import { ExternalLink, Lock, Trash, Users } from "lucide-react";
import { Button } from "@/app/components/button";
import { DetailItem } from "@/app/components/detail-item";
import { Dialog } from "@/app/components/dialog";
import { DialogOverlay } from "@/app/components/dialog-overlay";
import { FormAlert } from "@/app/components/form-alert";
import { LeadByline } from "@/app/components/lead-byline";
import { LeadPhotoThumb } from "@/app/components/lead-photo-thumb";
import { LeadTitle } from "@/app/components/lead-title";
import { PhotoViewer } from "@/app/components/photo-viewer";
import { formatJourCourtInstant } from "@/app/lib/dates";
import { useOccupationSignalee, type ContenuDeLaFeuille } from "./contenu-de-la-feuille";
import { changerLaVisibilite, supprimerLeLead } from "./enregistrer-le-lead";
import { AUTEUR_INCONNU, LIBELLE_DU_TYPE } from "./lead";
import type { FicheDuLead } from "./leads-serveur";
import { useActionDuLead } from "./use-action-du-lead";
import styles from "./leads.module.css";

export type LectureDuLeadProps = ContenuDeLaFeuille & {
  fiche: FicheDuLead;
  /* La visibilité a changé : la liste se relit. */
  onVisibilityChanged: () => void;
  /* Le lead n'existe plus pour ce compte (supprimé ici ou ailleurs, rendu privé, LEAD-20). */
  onGone: () => void;
};

/* Largeur de « Delete this lead? » relevée sur 467:1235. */
const LARGEUR_DE_LA_BOITE = 342;

/* Le corps de la sheet « Lead » (bloc 4 : 522:3847 privée, 522:4132 partagée vue par l'auteur,
   522:4289 vue par un autre). Dans l'ordre du formulaire, puis « Added by », la visibilité et
   les actions de LEAD-6 ; « Edit » est au pied de la sheet (`LeadSheet`).
   Sans lien ni photo (467:1177), photo agrandie (467:1216) et « Delete this lead? » (467:1235) :
   non redessinés en sheet, mêmes corps et mêmes boîtes qu'avant, par-dessus la sheet.
   LEAD-27 : ni « Convert to venue » ni « Convert to partner », sous aucune forme ; le cadre
   pointillé « NOT IN V1 » du Figma est une annotation, pas un composant. */
export const LectureDuLead: FC<LectureDuLeadProps> = ({ fiche, onVisibilityChanged, onGone, signalerOccupation }) => {
  const { lead, auteur, estAuteur, photos } = fiche;
  const idDuTitre = useId();
  /* LEAD-6 : la visibilité change sur place, sans relire la fiche, comme au bureau. */
  const [partage, setPartage] = useState(lead.partage);
  const [suppressionDemandee, setSuppressionDemandee] = useState(false);
  const [photoOuverte, setPhotoOuverte] = useState<number | null>(null);
  const { enCours, alerte, agir } = useActionDuLead(onGone);
  useOccupationSignalee(enCours, signalerOccupation);

  const changerVisibilite = (nouveauPartage: boolean): void => {
    void agir(
      () => changerLaVisibilite(lead.id, nouveauPartage),
      () => {
        setPartage(nouveauPartage);
        onVisibilityChanged();
      },
    );
  };

  const supprimer = (): void => {
    setSuppressionDemandee(false);
    void agir(() => supprimerLeLead(lead.id), onGone);
  };

  return (
    <>
      <div className={styles.fiche}>
        {/* FIGMA-MANQUANT: aucun échec d'action dessiné sur la fiche (partage, suppression).
            `FormAlert` en tête, comme l'échec d'enregistrement du formulaire (466:910). */}
        {alerte !== null && <FormAlert message={alerte} />}
        <LeadTitle name={lead.nom} />
        <DetailItem label="Type" value={LIBELLE_DU_TYPE[lead.type]} />
        {lead.lien_maps !== null && (
          <Button
            href={lead.lien_maps}
            icon={<ExternalLink aria-hidden="true" size={16} />}
            label="Open in Google Maps"
            tone="secondary"
          />
        )}
        {lead.notes !== null && <DetailItem label="Notes" value={lead.notes} />}
        {photos.length > 0 && (
          <div className={styles.photos}>
            {photos.map((photo, rang) => (
              <LeadPhotoThumb
                alt={`Photo ${rang + 1}`}
                key={photo.chemin}
                onOpen={() => {
                  setPhotoOuverte(rang);
                }}
                src={photo.adresse}
                state="filled"
              />
            ))}
          </div>
        )}
        <LeadByline
          text={`Added by ${auteur ?? AUTEUR_INCONNU} · ${formatJourCourtInstant(lead.created_at)}`}
          visibility={partage ? "shared" : "private"}
        />
        {/* LEAD-6 : le partage, le retour au privé et la suppression pour l'auteur seul. */}
        {estAuteur && !partage && (
          <Button
            disabled={enCours}
            icon={<Users aria-hidden="true" size={16} />}
            label="Share with team"
            onClick={() => {
              changerVisibilite(true);
            }}
            tone="secondary"
          />
        )}
        {estAuteur && partage && (
          <Button
            disabled={enCours}
            icon={<Lock aria-hidden="true" size={16} />}
            label="Make private"
            onClick={() => {
              changerVisibilite(false);
            }}
            tone="secondary"
          />
        )}
        {estAuteur && (
          /* Dessiné en secondaire dans la fiche (522:3977) ; le ton « danger » est celui de la
             confirmation. */
          <Button
            disabled={enCours}
            icon={<Trash aria-hidden="true" size={16} />}
            label="Delete"
            onClick={() => {
              setSuppressionDemandee(true);
            }}
            tone="secondary"
          />
        )}
      </div>
      <DialogOverlay
        isOpen={suppressionDemandee}
        labelledBy={idDuTitre}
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
          titleId={idDuTitre}
          width={LARGEUR_DE_LA_BOITE}
        />
      </DialogOverlay>
      <PhotoViewer
        onClose={() => {
          setPhotoOuverte(null);
        }}
        openAt={photoOuverte}
        photos={photos.map((photo, rang) => ({ src: photo.adresse, alt: `Photo ${rang + 1}` }))}
      />
    </>
  );
};
