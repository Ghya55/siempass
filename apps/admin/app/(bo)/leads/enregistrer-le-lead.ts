"use client";

import type { Database, RaisonLeadInaccessible, TypeLead } from "@siempass/db";
import { clientNavigateur } from "@/app/lib/supabase-navigateur";
import { BUCKET_DES_PHOTOS, TEXTES } from "./lead";

/* Les écritures d'un lead, depuis le navigateur : les droits par auteur sont jugés en base
   (LEAD-5, LEAD-6, LEAD-8). Aucun message de la base n'arrive à l'écran (LEAD-18) : chaque échec
   devient l'un des textes de la spec. */

export type SaisieDuLead = {
  readonly nom: string;
  readonly type: TypeLead;
  readonly lienMaps: string | null;
  readonly notes: string | null;
  readonly photos: string[];
};

/* « inaccessible » : le lead a été supprimé ou rendu privé pendant qu'on le lisait (LEAD-20,
   LEAD-21) ; `message` est le texte à afficher. */
export type ResultatDuLead =
  | { readonly statut: "ok" }
  | { readonly statut: "echec"; readonly message: string }
  | { readonly statut: "inaccessible"; readonly raison: RaisonLeadInaccessible; readonly message: string };

const ECHEC: ResultatDuLead = { statut: "echec", message: TEXTES.echecEnregistrement };

const MESSAGE_DE_LA_RAISON: Record<RaisonLeadInaccessible, string> = {
  prive: TEXTES.plusPartage,
  supprime: TEXTES.supprime,
};

/** Bloc 3 : création. L'identifiant est celui du dossier où les photos sont déjà parties. */
export async function creerLeLead(leadId: string, saisie: SaisieDuLead): Promise<ResultatDuLead> {
  try {
    const { error } = await clientNavigateur().from("leads").insert({
      id: leadId,
      nom: saisie.nom,
      type: saisie.type,
      lien_maps: saisie.lienMaps,
      notes: saisie.notes,
      photos: saisie.photos,
    });

    return error === null ? { statut: "ok" } : ECHEC;
  } catch {
    return ECHEC;
  }
}

/** « Edit lead » : modification du contenu. L'auteur ne change pas (LEAD-9). */
export async function modifierLeLead(leadId: string, saisie: SaisieDuLead): Promise<ResultatDuLead> {
  return mettreAJour(leadId, {
    nom: saisie.nom,
    type: saisie.type,
    lien_maps: saisie.lienMaps,
    notes: saisie.notes,
    photos: saisie.photos,
  });
}

/** « Share with team » (vrai) ou « Make private » (faux, l'auteur seul en base), LEAD-6. */
export async function changerLaVisibilite(leadId: string, partage: boolean): Promise<ResultatDuLead> {
  return mettreAJour(leadId, { partage });
}

/**
 * LEAD-8 : les fichiers du dossier `<id>/` d'abord, par l'API Storage, puis la ligne — dans cet
 * ordre : la base ne sait pas supprimer un fichier de Storage, et une ligne supprimée d'abord
 * laisserait des fichiers qu'aucun lead ne désigne plus. Une suppression refusée (pas l'auteur)
 * ne retire rien : Storage applique les mêmes droits que la ligne.
 */
export async function supprimerLeLead(leadId: string): Promise<ResultatDuLead> {
  try {
    const supabase = clientNavigateur();
    const photos = supabase.storage.from(BUCKET_DES_PHOTOS);
    const { data: fichiers, error: erreurDeListe } = await photos.list(leadId, { limit: 100 });
    if (erreurDeListe !== null) {
      return ECHEC;
    }
    if (fichiers.length > 0) {
      const { error } = await photos.remove(fichiers.map((fichier) => `${leadId}/${fichier.name}`));
      if (error !== null) {
        return ECHEC;
      }
    }
    const { data, error } = await supabase.from("leads").delete().eq("id", leadId).select("id");
    if (error !== null) {
      return ECHEC;
    }

    return data.length === 1 ? { statut: "ok" } : await raisonDeLAbsence(leadId);
  } catch {
    return ECHEC;
  }
}

type ChangementsDuLead = Database["public"]["Tables"]["leads"]["Update"];

async function mettreAJour(leadId: string, changements: ChangementsDuLead): Promise<ResultatDuLead> {
  try {
    /* Une mise à jour refusée par les droits ne modifie aucune ligne, sans erreur : la ligne
       relue dit si elle a eu lieu. */
    const { data, error } = await clientNavigateur().from("leads").update(changements).eq("id", leadId).select("id");
    if (error !== null) {
      return ECHEC;
    }

    return data.length === 1 ? { statut: "ok" } : await raisonDeLAbsence(leadId);
  } catch {
    return ECHEC;
  }
}

/* LEAD-20, LEAD-21 : `lead_inaccessible` dit pourquoi la ligne n'a pas été atteinte. */
async function raisonDeLAbsence(leadId: string): Promise<ResultatDuLead> {
  const { data, error } = await clientNavigateur().rpc("lead_inaccessible", { lead_id: leadId });
  if (error !== null || data === null) {
    return ECHEC;
  }

  return { statut: "inaccessible", raison: data, message: MESSAGE_DE_LA_RAISON[data] };
}
