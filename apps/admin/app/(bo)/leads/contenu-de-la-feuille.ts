"use client";

import { useEffect } from "react";

/* Une demande de fermeture de la sheet (la croix, le retour du téléphone) : le contenu qui a une
   saisie la retient pour poser « Discard changes? » (LEAD-19). */
export type DemandeDeFermeture = () => void;

/**
 * Ce que la sheet d'un lead (`LeadSheet`) confie au contenu qu'elle affiche. La sheet reste la
 * même d'un contenu à l'autre (lecture, puis « Edit lead », LEAD-30) ; son pied appartient à la
 * sheet, l'état qui le règle au contenu.
 */
export type ContenuDeLaFeuille = {
  /* Le contenu est occupé (enregistrement, envoi d'une photo, action) : le bouton du pied attend. */
  signalerOccupation: (occupe: boolean) => void;
};

export type SaisieDansLaFeuille = ContenuDeLaFeuille & {
  inscrireFermeture: (demande: DemandeDeFermeture | null) => void;
};

/* Le contenu rapporte son occupation tant qu'il est affiché, et la lève en partant. */
export function useOccupationSignalee(occupe: boolean, signalerOccupation: (occupe: boolean) => void): void {
  useEffect(() => {
    signalerOccupation(occupe);
  }, [occupe, signalerOccupation]);

  useEffect(() => {
    return () => {
      signalerOccupation(false);
    };
  }, [signalerOccupation]);
}
