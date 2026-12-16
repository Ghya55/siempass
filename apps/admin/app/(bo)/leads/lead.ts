import type { Tables, TypeLead } from "@siempass/db";

/* Le lead tel que les écrans le lisent (bloc 1 de specs/leads.md). `modifie_le` n'est affiché
   nulle part : il n'est pas lu. */
export const COLONNES_DU_LEAD = "id, created_at, auteur_id, nom, type, lien_maps, notes, photos, partage" as const;

export type Lead = Pick<
  Tables<"leads">,
  "id" | "created_at" | "auteur_id" | "nom" | "type" | "lien_maps" | "notes" | "photos" | "partage"
>;

/* Le bucket privé des photos (migration 20261216100000). */
export const BUCKET_DES_PHOTOS = "leads" as const;

/* LEAD-4, LEAD-16 : cinq photos au plus par lead. La base le vérifie aussi. */
export const PHOTOS_PAR_LEAD = 5;

/* Les trois types, dans l'ordre du `LeadTypePicker` (461:622), et leurs libellés (LEAD-2, LEAD-13). */
export const TYPES_DE_LEAD = ["venue", "person", "other"] as const satisfies readonly TypeLead[];

export const LIBELLE_DU_TYPE: Record<TypeLead, string> = {
  venue: "Venue",
  person: "Person",
  other: "Other",
};

/* Textes exacts de la spec (LEAD-13). */
export const TEXTES = {
  aucunLead: "No leads yet",
  echecDeLecture: "Couldn't load leads. Reload the page.",
  nomManquant: "Add a name",
  lienInvalide: "Paste a link",
  tropDePhotos: "Only 5 photos per lead.",
  echecEnregistrement: "Couldn't save. Try again.",
  plusPartage: "This lead is no longer shared.",
  supprime: "This lead no longer exists.",
} as const;

/* LEAD-15 : au moins aussi strict que la base (`lien_maps ~* '^https?://\S+$'`), pour que la base
   ne refuse jamais un lien que l'écran a accepté (LEAD-18 : aucun message de la base à l'écran).
   Le domaine n'est pas vérifié (LEAD-3). */
const LIEN_WEB = /^https?:\/\/\S+$/i;

export function estUnLienWeb(texte: string): boolean {
  if (!LIEN_WEB.test(texte)) {
    return false;
  }
  try {
    const url = new URL(texte);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

const IDENTIFIANT = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/* Un segment d'adresse ne va jamais tel quel à la base : un identifiant mal formé ferait
   échouer la requête au lieu de ne rien trouver. */
export function estUnIdentifiant(texte: string): boolean {
  return IDENTIFIANT.test(texte);
}

/**
 * LEAD-9 : le prénom du compte, à défaut son e-mail. L'e-mail d'un autre compte n'est pas lisible
 * depuis le back-office (`auth.users` n'est pas exposée, et Richard exclut une migration dans
 * cette PR) : seul celui du compte connecté est connu. `null` = ni l'un ni l'autre.
 */
export function nomDeLAuteur(prenom: string | null, adresseSiCEstMoi: string | null): string | null {
  const source = prenom !== null && prenom.trim() !== "" ? prenom.trim() : adresseSiCEstMoi;

  return source === null || source.trim() === "" ? null : source.trim();
}

/* Repli visible quand l'auteur n'a ni prénom lisible ni e-mail lisible (voir `nomDeLAuteur`).
   SPEC-MANQUANTE: la spec ne prévoit pas ce cas ; attend Ghya (ajouter un prénom au compte dans
   `profiles`, ou ouvrir l'e-mail des comptes par une migration). */
export const AUTEUR_INCONNU = "?" as const;

export function initialeDe(nom: string | null): string {
  return nom === null ? AUTEUR_INCONNU : nom.slice(0, 1).toUpperCase();
}
