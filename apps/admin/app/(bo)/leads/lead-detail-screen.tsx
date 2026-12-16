"use client";

import { useId, useState, type FC } from "react";
import { useRouter } from "next/navigation";
import { ExternalLink, Lock, Pencil, Trash, Users } from "lucide-react";
import { AdminScreen } from "@/app/components/admin-screen";
import { Button } from "@/app/components/button";
import { useCoque, useNaviguer } from "@/app/components/coque-contexte";
import { DetailItem } from "@/app/components/detail-item";
import { Dialog } from "@/app/components/dialog";
import { DialogOverlay } from "@/app/components/dialog-overlay";
import { FormAlert } from "@/app/components/form-alert";
import { LeadByline } from "@/app/components/lead-byline";
import { LeadPhotoThumb } from "@/app/components/lead-photo-thumb";
import { LeadTitle } from "@/app/components/lead-title";
import { MobileHeader } from "@/app/components/mobile-header";
import { MobileScreen } from "@/app/components/mobile-screen";
import { PhotoViewer } from "@/app/components/photo-viewer";
import { CHEMIN_LEADS, cheminModificationDuLead } from "@/app/lib/chemins";
import { formatJourCourtInstant } from "@/app/lib/dates";
import { changerLaVisibilite, supprimerLeLead, type ResultatDuLead } from "./enregistrer-le-lead";
import { AUTEUR_INCONNU, LIBELLE_DU_TYPE } from "./lead";
import type { FicheDuLead } from "./leads-serveur";
import styles from "./leads.module.css";

export type LeadDetailScreenProps = {
  fiche: FicheDuLead;
};

/* Largeur de « Delete this lead? » relevée sur 467:1235. */
const LARGEUR_DE_LA_BOITE = 342;

/* Fiche d'un lead (bloc 4 : 467:968 privée, 467:1031 partagée vue par l'auteur, 467:1110 vue par un
   autre, 467:1177 sans lien ni photo, 467:1216 photo agrandie, 467:1235 suppression).
   LEAD-27 : ni « Convert to venue » ni « Convert to partner », sous aucune forme ; le cadre
   pointillé « NOT IN V1 » du Figma est une annotation, pas un composant. */
export const LeadDetailScreen: FC<LeadDetailScreenProps> = ({ fiche }) => {
  const { lead, auteur, estAuteur, photos } = fiche;
  const router = useRouter();
  const naviguer = useNaviguer();
  const { annoncer } = useCoque();
  const idDuTitre = useId();
  const [enCours, setEnCours] = useState(false);
  const [alerte, setAlerte] = useState<string | null>(null);
  const [suppressionDemandee, setSuppressionDemandee] = useState(false);
  const [photoOuverte, setPhotoOuverte] = useState<number | null>(null);

  /* Toute action suit le même chemin. LEAD-20, LEAD-21 : un lead devenu invisible ferme la fiche
     sur la liste, sans message. */
  const agir = async (action: () => Promise<ResultatDuLead>, apres: () => void): Promise<void> => {
    setEnCours(true);
    setAlerte(null);
    const resultat = await action();
    if (resultat.statut === "inaccessible") {
      naviguer(CHEMIN_LEADS);
      return;
    }
    setEnCours(false);
    if (resultat.statut === "echec") {
      setAlerte(resultat.message);
      return;
    }
    apres();
  };

  const changerVisibilite = (partage: boolean): void => {
    void agir(
      () => changerLaVisibilite(lead.id, partage),
      () => {
        router.refresh();
      },
    );
  };

  const supprimer = (): void => {
    setSuppressionDemandee(false);
    void agir(
      () => supprimerLeLead(lead.id),
      () => {
        annoncer(CHEMIN_LEADS);
        router.replace(CHEMIN_LEADS);
      },
    );
  };

  const visibilite = lead.partage ? "shared" : "private";

  return (
    <AdminScreen>
      <MobileScreen
        header={
          <MobileHeader
            back={{
              href: CHEMIN_LEADS,
              label: "Back",
              onClick: () => {
                annoncer(CHEMIN_LEADS);
              },
            }}
            kind="inner"
            title="Lead"
          />
        }
      >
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
            visibility={visibilite}
          />
          {/* LEAD-6 : « Edit » pour tous ; le partage, le retour au privé et la suppression pour
              l'auteur seul. */}
          <Button
            disabled={enCours}
            icon={<Pencil aria-hidden="true" size={16} />}
            label="Edit"
            onClick={() => {
              naviguer(cheminModificationDuLead(lead.id));
            }}
            tone="secondary"
          />
          {estAuteur && !lead.partage && (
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
          {estAuteur && lead.partage && (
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
            /* FIGMA-MANQUANT: pas de ton « danger » dans `Button` (284:482) ; « Delete » est
               dessiné en secondaire (467:1091), gardé tel quel ici ; dans la boîte de confirmation
               (467:1235, dessiné en principal) il prend le ton « danger » codé hors Figma. */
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
      </MobileScreen>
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
    </AdminScreen>
  );
};
