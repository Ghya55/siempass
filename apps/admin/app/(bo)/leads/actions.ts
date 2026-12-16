"use server";

import { lireLeLead, type FicheDuLead } from "./leads-serveur";

/**
 * Bloc 5 : la fiche d'un lead pour le panneau du bureau, lue à l'ouverture, avec la session : les
 * droits par auteur s'appliquent en base (LEAD-5, LEAD-6, LEAD-25), les photos arrivent en
 * adresses signées fraîches. `null` : le lead n'est pas (ou plus) visible (LEAD-20, LEAD-21).
 * Une action serveur est un point d'entrée public : l'identifiant reçu est vérifié avant tout.
 */
export async function lireLaFicheDuLead(leadIdRecu: unknown): Promise<FicheDuLead | null> {
  if (typeof leadIdRecu !== "string") {
    return null;
  }

  return lireLeLead(leadIdRecu);
}
