"use client";

import { useEffect, useRef } from "react";

/* La marque de l'entrée ajoutée par une couche ouverte (une `BottomSheet`). */
const MARQUE = "siempassCouche";

export type EntreeDHistorique = {
  /** La couche est ouverte : une entrée d'historique lui appartient. */
  estOuverte: boolean;
  /**
   * Le retour du téléphone ou du navigateur (balayage d'iOS compris) a été demandé, couche
   * ouverte. L'entrée est déjà remise en place : fermer la couche (`estOuverte` à `false`) la
   * retire ; la garder ouverte (une question « Discard changes? ») la garde.
   */
  surRetour: () => void;
};

/**
 * LEAD-19 : le retour du téléphone ou du navigateur vaut la croix d'une couche ouverte, au lieu de
 * quitter la page. À l'ouverture, une entrée d'historique est ajoutée à la même adresse
 * (`pushState`, que Next garde sans recharger la page ni relire le serveur). Le retour la retire
 * (`popstate`) : elle est aussitôt remise, puis `surRetour` décide. Une fermeture par l'écran
 * (croix, « Save ») la retire elle-même (`history.back()`), sans appeler `surRetour`.
 */
export function useEntreeDHistorique({ estOuverte, surRetour }: EntreeDHistorique): void {
  const ouverte = useRef(estOuverte);
  const demande = useRef(surRetour);
  /* Le `popstate` qui suit notre propre `history.back()` n'est pas un retour de l'utilisateur. */
  const retourAttendu = useRef(false);

  useEffect(() => {
    demande.current = surRetour;
  }, [surRetour]);

  useEffect(() => {
    ouverte.current = estOuverte;
    const entreePresente = estNotreEntree(window.history.state);
    if (estOuverte && !entreePresente) {
      ajouterEntree();
    } else if (!estOuverte && entreePresente) {
      retourAttendu.current = true;
      window.history.back();
    }
  }, [estOuverte]);

  useEffect(() => {
    const suivreLeRetour = (evenement: PopStateEvent): void => {
      if (retourAttendu.current) {
        retourAttendu.current = false;
        return;
      }
      if (!ouverte.current || estNotreEntree(evenement.state)) {
        return;
      }
      ajouterEntree();
      demande.current();
    };
    window.addEventListener("popstate", suivreLeRetour);

    return () => {
      window.removeEventListener("popstate", suivreLeRetour);
    };
  }, []);
}

/* Même adresse : la page ne change pas, seul l'historique s'allonge d'un pas. Next recopie dans
   cet état ce dont son routeur a besoin pour revenir sans recharger. */
function ajouterEntree(): void {
  window.history.pushState({ [MARQUE]: true }, "");
}

function estNotreEntree(etat: unknown): boolean {
  return typeof etat === "object" && etat !== null && MARQUE in etat && etat[MARQUE] === true;
}
