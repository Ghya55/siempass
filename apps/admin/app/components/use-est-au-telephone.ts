"use client";

import { useSyncExternalStore } from "react";

/* Point de rupture mobile du back-office (767 px), comme `deux-mises-en-page.module.css`. */
const TELEPHONE = "(max-width: 767px)";

function abonner(changer: () => void): () => void {
  const requete = window.matchMedia(TELEPHONE);
  requete.addEventListener("change", changer);

  return () => {
    requete.removeEventListener("change", changer);
  };
}

function lire(): boolean {
  return window.matchMedia(TELEPHONE).matches;
}

/* Le serveur ne connaît pas la largeur de l'écran. */
function lireSurLeServeur(): null {
  return null;
}

/**
 * La largeur de l'écran, quand une partie de l'interface ne peut pas être rendue deux fois et
 * cachée par le CSS (`DeuxMisesEnPage`) : la fiche d'un lead, panneau au bureau ou bottom sheet au
 * téléphone, porte une saisie qui ne doit exister qu'une fois. `null` tant que la largeur n'est
 * pas lue (rendu serveur, premier rendu de l'hydratation) : ni l'un ni l'autre n'est rendu.
 */
export function useEstAuTelephone(): boolean | null {
  return useSyncExternalStore(abonner, lire, lireSurLeServeur);
}
