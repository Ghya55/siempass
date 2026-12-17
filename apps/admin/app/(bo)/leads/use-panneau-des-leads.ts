"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { CHEMIN_LEADS } from "@/app/lib/chemins";
import { lireLaFicheDuLead } from "./actions";
import type { FicheDuLead } from "./leads-serveur";

/* La fiche d'un lead : panneau de droite au bureau (bloc 5), bottom sheet au téléphone (blocs 3 et
   4, `LeadSheet`). `version` change à chaque fiche relue : le panneau
   repart alors de la fiche enregistrée. */
export type PanneauDesLeads =
  | { readonly etat: "ferme" }
  | { readonly etat: "creation"; readonly leadId: string }
  | { readonly etat: "chargement"; readonly leadId: string; readonly titre: string }
  | { readonly etat: "echec"; readonly leadId: string; readonly titre: string }
  | { readonly etat: "fiche"; readonly fiche: FicheDuLead; readonly version: number };

/* Abandon de la saisie du panneau ouvert : les photos envoyées et jamais enregistrées partent. */
export type AbandonDuPanneau = () => Promise<void>;

export type PanneauDesLeadsActions = {
  readonly panneau: PanneauDesLeads;
  readonly ouvrir: (leadId: string, titre: string) => void;
  readonly creer: () => void;
  readonly fermer: () => void;
  /* Après un « Save » réussi : la création se ferme sur le tableau (le nouveau lead en tête), la
     fiche se relit. */
  readonly apresEnregistrement: () => void;
  /* Le lead n'est plus visible (supprimé, rendu privé) : le panneau se ferme, le tableau se relit. */
  readonly disparu: () => void;
  readonly inscrireAbandon: (abandon: AbandonDuPanneau | null) => void;
  /* Le tableau se relit (une visibilité a changé). */
  readonly rafraichir: () => void;
};

/* Le titre d'un lead est son nom, lu dans le tableau ; « Lead » s'il n'y est pas. */
export type OuvertAuDepart =
  | { readonly etat: "fiche"; readonly leadId: string; readonly titre: string }
  | { readonly etat: "creation" }
  | null;

const FERME: PanneauDesLeads = { etat: "ferme" };

/**
 * L'état du panneau de la page Leads au bureau. La fiche est lue à l'ouverture (photos signées
 * fraîches, LEAD-20 : un lead devenu invisible ne s'ouvre pas). Fermer ne demande rien (LEAD-19),
 * mais ce qui a été envoyé pendant la saisie et jamais enregistré est retiré.
 *
 * `ouvertAuDepart` : un lead ou la création, demandé par l'adresse (`?lead=`, ou une ancienne
 * adresse des écrans mobiles qui y renvoie).
 */
export function usePanneauDesLeads(ouvertAuDepart: OuvertAuDepart): PanneauDesLeadsActions {
  const router = useRouter();
  const [panneau, setPanneau] = useState<PanneauDesLeads>(() => panneauDeDepart(ouvertAuDepart));
  /* Seule la dernière lecture demandée compte : un second clic rapide gagne sur le premier. */
  const derniereDemande = useRef(0);
  const abandon = useRef<AbandonDuPanneau | null>(null);

  const quitterLeLeadOuvert = useCallback(() => {
    const abandonner = abandon.current;
    abandon.current = null;
    derniereDemande.current += 1;
    if (abandonner !== null) {
      void abandonner();
    }
  }, []);

  const appliquer = useCallback(
    (demande: number, leadId: string, titre: string, fiche: FicheDuLead | null | "echec") => {
      if (demande !== derniereDemande.current) {
        return;
      }
      if (fiche === "echec") {
        setPanneau({ etat: "echec", leadId, titre });
        return;
      }
      if (fiche === null) {
        setPanneau(FERME);
        router.refresh();
        return;
      }
      setPanneau({ etat: "fiche", fiche, version: demande });
    },
    [router],
  );

  const lire = useCallback(
    (leadId: string, titre: string): void => {
      derniereDemande.current += 1;
      const demande = derniereDemande.current;
      lireLaFicheDuLead(leadId).then(
        (fiche) => {
          appliquer(demande, leadId, titre, fiche);
        },
        () => {
          appliquer(demande, leadId, titre, "echec");
        },
      );
    },
    [appliquer],
  );

  const ouvrir = useCallback(
    (leadId: string, titre: string) => {
      quitterLeLeadOuvert();
      setPanneau({ etat: "chargement", leadId, titre });
      lire(leadId, titre);
    },
    [lire, quitterLeLeadOuvert],
  );

  const creer = useCallback(() => {
    quitterLeLeadOuvert();
    /* L'identifiant est tiré avant « Save » : les photos partent dès qu'elles sont choisies, dans
       le dossier du lead (LEAD-17), comme au téléphone. */
    setPanneau({ etat: "creation", leadId: crypto.randomUUID() });
  }, [quitterLeLeadOuvert]);

  const fermer = useCallback(() => {
    quitterLeLeadOuvert();
    setPanneau(FERME);
  }, [quitterLeLeadOuvert]);

  const disparu = useCallback(() => {
    abandon.current = null;
    derniereDemande.current += 1;
    setPanneau(FERME);
    router.refresh();
  }, [router]);

  const apresEnregistrement = useCallback(() => {
    /* Enregistrées : les photos du panneau ne sont plus à abandonner. */
    abandon.current = null;
    router.refresh();
    if (panneau.etat === "fiche") {
      /* Le panneau reste affiché tel quel jusqu'à la fiche relue. */
      lire(panneau.fiche.lead.id, panneau.fiche.lead.nom);
      return;
    }
    /* SPEC-MANQUANTE: la spec ne dit pas où mène « Save » de « New lead » au bureau. Comme au
       téléphone (bloc 3) : retour au tableau, le nouveau lead en tête. Attend Ghya. */
    derniereDemande.current += 1;
    setPanneau(FERME);
  }, [lire, panneau, router]);

  const rafraichir = useCallback(() => {
    router.refresh();
  }, [router]);

  const inscrireAbandon = useCallback((abandonner: AbandonDuPanneau | null) => {
    abandon.current = abandonner;
  }, []);

  /* L'adresse demandait une fiche (`?lead=`) : elle s'ouvre une fois (voir
     `panneauDeDepart`), puis l'adresse redevient celle de la page, pour qu'un rechargement ne le
     rouvre pas. */
  useEffect(() => {
    if (ouvertAuDepart === null) {
      return;
    }
    window.history.replaceState(null, "", CHEMIN_LEADS);
    if (ouvertAuDepart.etat === "fiche") {
      lire(ouvertAuDepart.leadId, ouvertAuDepart.titre);
    }
    // Une seule fois, à l'arrivée sur la page.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { panneau, ouvrir, creer, fermer, apresEnregistrement, disparu, inscrireAbandon, rafraichir };
}

function panneauDeDepart(ouvertAuDepart: OuvertAuDepart): PanneauDesLeads {
  if (ouvertAuDepart === null) {
    return FERME;
  }

  return ouvertAuDepart.etat === "creation"
    ? { etat: "creation", leadId: crypto.randomUUID() }
    : { etat: "chargement", leadId: ouvertAuDepart.leadId, titre: ouvertAuDepart.titre };
}
