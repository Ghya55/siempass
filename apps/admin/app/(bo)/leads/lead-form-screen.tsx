"use client";

import { useCallback, useEffect, useId, useState, type FC, type MouseEvent } from "react";
import { useRouter } from "next/navigation";
import { AdminScreen } from "@/app/components/admin-screen";
import { Button } from "@/app/components/button";
import { useCoque, type DemanderSortie } from "@/app/components/coque-contexte";
import { Dialog } from "@/app/components/dialog";
import { DialogOverlay } from "@/app/components/dialog-overlay";
import { FormAlert } from "@/app/components/form-alert";
import { MobileActionBar } from "@/app/components/mobile-action-bar";
import { MobileHeader } from "@/app/components/mobile-header";
import { MobileScreen } from "@/app/components/mobile-screen";
import { CHEMIN_LEADS, cheminDuLead, PANNEAU_NOUVEAU_LEAD } from "@/app/lib/chemins";
import { useLeaveGuard } from "../venues/[id]/edit/use-leave-guard";
import { ChampsDuLead } from "./champs-du-lead";
import type { FicheDuLead } from "./leads-serveur";
import { useFormulaireDuLead, VALEURS_D_UN_NOUVEAU_LEAD, valeursDuLead } from "./use-formulaire-du-lead";
import { usePanneauAuBureau } from "./use-panneau-au-bureau";
import { usePhotosDuLead } from "./use-photos-du-lead";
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
  /* Au bureau, la création s'ouvre dans le panneau, avec son propre identifiant : celui tiré ici
     pour le téléphone n'a servi à rien. */
  usePanneauAuBureau(props.mode === "creation" ? PANNEAU_NOUVEAU_LEAD : leadId);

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
          <ChampsDuLead
            formulaire={formulaire}
            idDuChamp={idDuChamp}
            nomAuFocus={props.mode === "creation"}
            photos={photos}
          />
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
