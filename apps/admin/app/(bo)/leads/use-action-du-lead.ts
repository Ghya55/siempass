"use client";

import { useCallback, useState } from "react";
import type { ResultatDuLead } from "./enregistrer-le-lead";

export type ActionDuLead = {
  readonly enCours: boolean;
  /* L'échec de la dernière action, à afficher en tête de la fiche. */
  readonly alerte: string | null;
  /* Lance `action`, puis `apres` si elle a réussi. */
  readonly agir: (action: () => Promise<ResultatDuLead>, apres: () => void) => Promise<void>;
};

/**
 * Les actions de la fiche d'un lead (« Share with team », « Make private », « Delete »), au
 * téléphone (bloc 4) comme au bureau (bloc 5) : toutes suivent le même chemin. LEAD-20, LEAD-21 :
 * un lead devenu invisible ferme la fiche (`siInaccessible`), sans message.
 */
export function useActionDuLead(siInaccessible: () => void): ActionDuLead {
  const [enCours, setEnCours] = useState(false);
  const [alerte, setAlerte] = useState<string | null>(null);

  const agir = useCallback(
    async (action: () => Promise<ResultatDuLead>, apres: () => void): Promise<void> => {
      setEnCours(true);
      setAlerte(null);
      const resultat = await action();
      if (resultat.statut === "inaccessible") {
        siInaccessible();
        return;
      }
      setEnCours(false);
      if (resultat.statut === "echec") {
        setAlerte(resultat.message);
        return;
      }
      apres();
    },
    [siInaccessible],
  );

  return { enCours, alerte, agir };
}
