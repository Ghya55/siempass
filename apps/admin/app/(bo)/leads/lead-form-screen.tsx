"use client";

import { useCallback, useEffect, useId, useState, type FC, type MouseEvent } from "react";
import { useRouter } from "next/navigation";
import { AdminScreen } from "@/app/components/admin-screen";
import { Button } from "@/app/components/button";
import { useCoque, type DemanderSortie } from "@/app/components/coque-contexte";
import { Dialog } from "@/app/components/dialog";
import { DialogOverlay } from "@/app/components/dialog-overlay";
import { Field } from "@/app/components/field";
import { FormAlert } from "@/app/components/form-alert";
import { LeadPhotoThumb } from "@/app/components/lead-photo-thumb";
import { LeadPhotosField } from "@/app/components/lead-photos-field";
import { LeadTypePicker } from "@/app/components/lead-type-picker";
import { MobileActionBar } from "@/app/components/mobile-action-bar";
import { MobileHeader } from "@/app/components/mobile-header";
import { MobileScreen } from "@/app/components/mobile-screen";
import { CHEMIN_LEADS, cheminDuLead } from "@/app/lib/chemins";
import { useLeaveGuard } from "../venues/[id]/edit/use-leave-guard";
import { PHOTOS_PAR_LEAD, TEXTES } from "./lead";
import type { FicheDuLead } from "./leads-serveur";
import { useFormulaireDuLead, VALEURS_D_UN_NOUVEAU_LEAD, valeursDuLead } from "./use-formulaire-du-lead";
import { usePhotosDuLead, type PhotoDuFormulaire } from "./use-photos-du-lead";
import styles from "./leads.module.css";

export type LeadFormScreenProps =
  | { mode: "creation"; leadId: string }
  | { mode: "modification"; fiche: FicheDuLead };

/* Largeur de la boîte « Discard changes? » relevée sur 466:993 : l'écran moins 24 px de chaque côté. */
const LARGEUR_DE_LA_BOITE = 342;

/* LEAD-21 : « This lead no longer exists. » au « Save », puis retour à la liste.
   SPEC-MANQUANTE: le délai entre le message et le retour n'est pas dit ; attend Ghya. */
const RETOUR_APRES_SUPPRESSION_MS = 2500;

const AUCUNE_PHOTO: [] = [];

/* Création (bloc 3 : 466:244, 466:364, 466:478, 466:575, 466:688, 466:780, 466:910, 466:993) et
   « Edit lead » (503:3361), même formulaire. */
export const LeadFormScreen: FC<LeadFormScreenProps> = (props) => {
  const router = useRouter();
  const { annoncer } = useCoque();
  const idDuChamp = useId();
  const leadId = props.mode === "creation" ? props.leadId : props.fiche.lead.id;
  const [initiales] = useState(() =>
    props.mode === "creation" ? VALEURS_D_UN_NOUVEAU_LEAD : valeursDuLead(props.fiche.lead),
  );
  const photos = usePhotosDuLead(leadId, props.mode === "creation" ? AUCUNE_PHOTO : props.fiche.photos);
  const formulaire = useFormulaireDuLead({ leadId, mode: props.mode, initiales, photos });
  const sortie = useLeaveGuard(formulaire.estModifie && !formulaire.enCours);
  const [supprime, setSupprime] = useState(false);

  /* Une sortie par la barre latérale (au-dessus du point de rupture) demande aussi. Fonction
     stable : `AdminScreen` la confie à la coque, dont cet écran lit le contexte ; une nouvelle
     fonction à chaque rendu relancerait l'un par l'autre sans fin. */
  const { abandonner } = photos;
  const { askToLeave } = sortie;
  const retenir = formulaire.estModifie && !supprime;
  const sortirDeLaCoque = useCallback(
    (sortir: () => void) => {
      askToLeave(() => {
        void abandonner();
        sortir();
      });
    },
    [abandonner, askToLeave],
  );
  const demanderSortie: DemanderSortie = retenir ? sortirDeLaCoque : undefined;

  const retour = props.mode === "creation" ? CHEMIN_LEADS : cheminDuLead(leadId);
  const titre = props.mode === "creation" ? "New lead" : "Edit lead";

  /* Quitter vers `vers` : les photos envoyées pendant la saisie, jamais enregistrées, partent. */
  const quitter = (vers: string): void => {
    void photos.abandonner();
    annoncer(vers);
    router.push(vers);
  };

  const revenir = (evenement: MouseEvent<HTMLAnchorElement>): void => {
    if (formulaire.estModifie && !supprime) {
      evenement.preventDefault();
      sortie.askToLeave(() => {
        quitter(retour);
      });
      return;
    }
    annoncer(retour);
  };

  useEffect(() => {
    if (!supprime) {
      return;
    }
    const minuterie = window.setTimeout(() => {
      quitter(CHEMIN_LEADS);
    }, RETOUR_APRES_SUPPRESSION_MS);

    return () => {
      window.clearTimeout(minuterie);
    };
    // `quitter` change à chaque rendu ; seul le passage à « supprimé » compte.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [supprime]);

  const enregistrer = async (): Promise<void> => {
    const resultat = await formulaire.enregistrer();
    if (resultat === null) {
      return;
    }
    if (resultat.statut === "inaccessible" && resultat.raison === "supprime") {
      setSupprime(true);
      return;
    }
    if (resultat.statut !== "ok") {
      return;
    }
    /* Création : retour à la liste, le nouveau lead en tête (bloc 3). Modification : retour à la
       fiche. SPEC-MANQUANTE: la spec ne dit pas où mène « Save » d'« Edit lead » ; attend Ghya. */
    const vers = props.mode === "creation" ? CHEMIN_LEADS : cheminDuLead(leadId);
    annoncer(vers);
    router.replace(vers);
  };

  return (
    <AdminScreen demanderSortie={demanderSortie}>
      <MobileScreen
        actionBar={
          <MobileActionBar
            disabled={formulaire.enCours || photos.envoiEnCours || supprime}
            label="Save"
            onClick={() => {
              void enregistrer();
            }}
          />
        }
        header={<MobileHeader back={{ href: retour, label: "Back", onClick: revenir }} kind="inner" title={titre} />}
      >
        <form
          className={styles.formulaire}
          noValidate
          onSubmit={(evenement) => {
            evenement.preventDefault();
            void enregistrer();
          }}
        >
          {formulaire.alerte !== null && <FormAlert message={formulaire.alerte} />}
          <Field
            autoFocus={props.mode === "creation"}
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
        </form>
      </MobileScreen>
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
    </AdminScreen>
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
