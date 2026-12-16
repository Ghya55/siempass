import type { SiemPassSupabaseClient } from "@siempass/db";
import { creerClientAdmin } from "@/app/lib/supabase-serveur";
import { BUCKET_DES_PHOTOS, COLONNES_DU_LEAD, estUnIdentifiant, nomDeLAuteur, type Lead } from "./lead";

/* Lectures des écrans Leads, côté serveur, avec la session : les droits par auteur (LEAD-5,
   LEAD-6) s'appliquent en base, un lead privé d'un autre n'arrive jamais ici. */

/* Durée de vie des adresses signées des photos : de quoi regarder une fiche, pas de quoi faire
   circuler un lien (LEAD-12). Une photo déjà affichée reste dans le cache du navigateur. */
const DUREE_DES_ADRESSES_SIGNEES_S = 600;

/** Le compte connecté : de quoi décider des actions de la fiche (LEAD-6) et nommer l'auteur. */
type Connecte = {
  readonly id: string;
  readonly adresse: string | null;
};

export type LigneDeLead = {
  readonly lead: Lead;
  /** Prénom de l'auteur, à défaut son e-mail, à défaut `null` (LEAD-9). */
  readonly auteur: string | null;
  /** Le compte connecté a créé ce lead : actions du panneau au bureau (LEAD-6). */
  readonly estAuteur: boolean;
};

export type ListeDesLeads = { readonly statut: "ok"; readonly lignes: LigneDeLead[] } | { readonly statut: "erreur" };

export type PhotoAffichee = {
  readonly chemin: string;
  /** Adresse signée de courte durée ; `null` si Storage ne l'a pas délivrée. */
  readonly adresse: string | null;
};

export type FicheDuLead = {
  readonly lead: Lead;
  readonly auteur: string | null;
  readonly estAuteur: boolean;
  readonly photos: PhotoAffichee[];
};

async function lireConnecte(supabase: SiemPassSupabaseClient): Promise<Connecte | null> {
  const { data } = await supabase.auth.getClaims();
  const id = data?.claims.sub;
  if (data === null || id === undefined) {
    return null;
  }
  const adresse = data.claims.email;

  return { id, adresse: typeof adresse === "string" ? adresse : null };
}

async function lirePrenoms(supabase: SiemPassSupabaseClient, ids: string[]): Promise<Map<string, string>> {
  if (ids.length === 0) {
    return new Map();
  }
  /* Une lecture refusée ou vide ne bloque rien : l'auteur se replie sur l'e-mail (LEAD-9). */
  const { data } = await supabase.from("profiles").select("id, prenom").in("id", ids);

  return new Map((data ?? []).map((profil) => [profil.id, profil.prenom]));
}

function auteurDu(lead: Lead, prenoms: Map<string, string>, connecte: Connecte | null): string | null {
  const adresseSiCEstMoi = connecte !== null && connecte.id === lead.auteur_id ? connecte.adresse : null;

  return nomDeLAuteur(prenoms.get(lead.auteur_id) ?? null, adresseSiCEstMoi);
}

/** Bloc 2 : les leads visibles, du plus récent au plus ancien (LEAD-29). */
export async function lireLesLeads(): Promise<ListeDesLeads> {
  const supabase = await creerClientAdmin();
  const [connecte, leads] = await Promise.all([
    lireConnecte(supabase),
    supabase.from("leads").select(COLONNES_DU_LEAD).order("created_at", { ascending: false }),
  ]);

  if (leads.error !== null) {
    return { statut: "erreur" };
  }
  const prenoms = await lirePrenoms(supabase, [...new Set(leads.data.map((lead) => lead.auteur_id))]);

  return {
    statut: "ok",
    lignes: leads.data.map((lead) => ({
      lead,
      auteur: auteurDu(lead, prenoms, connecte),
      estAuteur: connecte !== null && connecte.id === lead.auteur_id,
    })),
  };
}

/**
 * Bloc 4 : un lead et ses photos en adresses signées. `null` si le lead n'est pas (ou plus)
 * visible : supprimé, rendu privé par son auteur (LEAD-20, LEAD-21), ou adresse inventée.
 */
export async function lireLeLead(leadId: string): Promise<FicheDuLead | null> {
  if (!estUnIdentifiant(leadId)) {
    return null;
  }
  const supabase = await creerClientAdmin();
  const [connecte, resultat] = await Promise.all([
    lireConnecte(supabase),
    supabase.from("leads").select(COLONNES_DU_LEAD).eq("id", leadId).maybeSingle(),
  ]);
  const lead = resultat.data;
  if (lead === null) {
    return null;
  }

  const [prenoms, photos] = await Promise.all([
    lirePrenoms(supabase, [lead.auteur_id]),
    signerLesPhotos(supabase, lead.photos),
  ]);

  return {
    lead,
    auteur: auteurDu(lead, prenoms, connecte),
    estAuteur: connecte !== null && connecte.id === lead.auteur_id,
    photos,
  };
}

async function signerLesPhotos(supabase: SiemPassSupabaseClient, chemins: string[]): Promise<PhotoAffichee[]> {
  if (chemins.length === 0) {
    return [];
  }
  const { data } = await supabase.storage.from(BUCKET_DES_PHOTOS).createSignedUrls(chemins, DUREE_DES_ADRESSES_SIGNEES_S);
  const adresses = new Map((data ?? []).map((signee) => [signee.path, signee.error === null ? signee.signedUrl : null]));

  return chemins.map((chemin) => ({ chemin, adresse: adresses.get(chemin) ?? null }));
}
