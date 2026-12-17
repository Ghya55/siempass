"use client";

import { useEffect, useRef } from "react";
import type { AbandonDuPanneau } from "./use-panneau-des-leads";

/**
 * La saisie ouverte (panneau du bureau, bottom sheet du téléphone) confie à la page la dernière
 * version de son abandon (les photos envoyées changent), et la reprend en disparaissant. La page
 * l'appelle elle-même au bon moment : un effet de démontage ne saurait pas si la saisie vient
 * d'être enregistrée.
 */
export function useAbandonConfie(
  abandonner: AbandonDuPanneau,
  inscrireAbandon: (abandon: AbandonDuPanneau | null) => void,
): void {
  const dernier = useRef(abandonner);

  useEffect(() => {
    dernier.current = abandonner;
  }, [abandonner]);

  useEffect(() => {
    inscrireAbandon(() => dernier.current());

    return () => {
      inscrireAbandon(null);
    };
  }, [inscrireAbandon]);
}
