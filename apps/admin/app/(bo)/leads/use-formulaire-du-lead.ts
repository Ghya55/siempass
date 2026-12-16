"use client";

import { useCallback, useState } from "react";
import type { TypeLead } from "@siempass/db";
import { estUnLienWeb, TEXTES, type Lead } from "./lead";
import { creerLeLead, modifierLeLead, type ResultatDuLead, type SaisieDuLead } from "./enregistrer-le-lead";
import type { PhotosDuLead } from "./use-photos-du-lead";

export type ValeursDuLead = {
  readonly nom: string;
  readonly type: TypeLead;
  readonly lienMaps: string;
  readonly notes: string;
};

/* Bloc 3 : un nouveau lead naît vide, « Venue » présélectionné (LEAD-2). */
export const VALEURS_D_UN_NOUVEAU_LEAD: ValeursDuLead = { nom: "", type: "venue", lienMaps: "", notes: "" };

export function valeursDuLead(lead: Lead): ValeursDuLead {
  return { nom: lead.nom, type: lead.type, lienMaps: lead.lien_maps ?? "", notes: lead.notes ?? "" };
}

type Erreurs = {
  readonly nom: string | null;
  readonly lienMaps: string | null;
};

const SANS_ERREUR: Erreurs = { nom: null, lienMaps: null };

export type FormulaireDuLead = {
  readonly valeurs: ValeursDuLead;
  readonly changer: <Champ extends keyof ValeursDuLead>(champ: Champ, valeur: ValeursDuLead[Champ]) => void;
  readonly erreurs: Erreurs;
  /* L'échec du dernier « Save » (LEAD-18, LEAD-20, LEAD-21), en tête du formulaire. */
  readonly alerte: string | null;
  readonly enCours: boolean;
  readonly estModifie: boolean;
  /* Rend le résultat de l'écriture, ou `null` si la saisie a été refusée à l'écran. */
  readonly enregistrer: () => Promise<ResultatDuLead | null>;
};

/**
 * La saisie d'un lead, en création comme en modification (« Edit lead », identique). « Save »
 * vérifie à l'écran ce que la base refuserait (LEAD-14, LEAD-15), pour qu'aucun message de la base
 * n'apparaisse (LEAD-18). La saisie reste à l'écran après un échec.
 */
export function useFormulaireDuLead(args: {
  leadId: string;
  mode: "creation" | "modification";
  initiales: ValeursDuLead;
  photos: PhotosDuLead;
}): FormulaireDuLead {
  const { leadId, mode, initiales, photos } = args;
  const [valeurs, setValeurs] = useState<ValeursDuLead>(initiales);
  const [erreurs, setErreurs] = useState<Erreurs>(SANS_ERREUR);
  const [alerte, setAlerte] = useState<string | null>(null);
  const [enCours, setEnCours] = useState(false);

  const changer = useCallback(<Champ extends keyof ValeursDuLead>(champ: Champ, valeur: ValeursDuLead[Champ]) => {
    setValeurs((actuelles) => ({ ...actuelles, [champ]: valeur }));
  }, []);

  const estModifie =
    photos.estModifie ||
    valeurs.nom !== initiales.nom ||
    valeurs.type !== initiales.type ||
    valeurs.lienMaps !== initiales.lienMaps ||
    valeurs.notes !== initiales.notes;

  const enregistrer = useCallback(async (): Promise<ResultatDuLead | null> => {
    const nom = valeurs.nom.trim();
    const lienMaps = valeurs.lienMaps.trim();
    const refus: Erreurs = {
      nom: nom === "" ? TEXTES.nomManquant : null,
      lienMaps: lienMaps !== "" && !estUnLienWeb(lienMaps) ? TEXTES.lienInvalide : null,
    };
    setErreurs(refus);
    if (refus.nom !== null || refus.lienMaps !== null) {
      return null;
    }

    const saisie: SaisieDuLead = {
      nom,
      type: valeurs.type,
      lienMaps: lienMaps === "" ? null : lienMaps,
      notes: valeurs.notes.trim() === "" ? null : valeurs.notes,
      photos: photos.cheminsAEnregistrer,
    };
    setEnCours(true);
    setAlerte(null);
    const resultat = mode === "creation" ? await creerLeLead(leadId, saisie) : await modifierLeLead(leadId, saisie);

    if (resultat.statut === "ok") {
      await photos.apresEnregistrement();
      /* `enCours` reste vrai jusqu'à la navigation : « Save » ne repart pas deux fois. */
      return resultat;
    }
    setEnCours(false);
    setAlerte(resultat.message);

    return resultat;
  }, [leadId, mode, photos, valeurs]);

  return { valeurs, changer, erreurs, alerte, enCours, estModifie, enregistrer };
}
