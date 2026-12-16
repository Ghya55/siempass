"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useCoque } from "@/app/components/coque-contexte";
import { cheminDuPanneauDuLead } from "@/app/lib/chemins";

/* Au-dessus du point de rupture mobile du back-office (767 px), comme les feuilles de style. */
const GRAND_ECRAN = "(min-width: 768px)";

/**
 * Une adresse du téléphone (`/leads/new`, `/leads/<id>`, `/leads/<id>/edit`) ouverte sur un grand
 * écran renvoie au tableau, panneau ouvert sur le même lead (ou sur la création) : au bureau, la
 * fiche est un panneau (bloc 5), pas un écran plein. La largeur n'est lue qu'à l'ouverture de
 * l'écran : un téléphone qu'on tourne en cours de saisie ne perd rien.
 */
export function usePanneauAuBureau(leadId: string): void {
  const router = useRouter();
  const { annoncer } = useCoque();

  useEffect(() => {
    if (!window.matchMedia(GRAND_ECRAN).matches) {
      return;
    }
    const vers = cheminDuPanneauDuLead(leadId);
    annoncer(vers);
    router.replace(vers);
    // Une seule lecture, à l'ouverture de l'écran (voir plus haut).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}
