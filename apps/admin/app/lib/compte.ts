import { cache } from "react";
import { creerClientAdmin } from "./supabase-serveur";

/** Le compte connecté, tel que la coque l'affiche (adresse dans la barre, initiale dans l'avatar). */
export type CompteConnecte = {
  /** Vide seulement si la session s'est éteinte entre le proxy et la page. */
  readonly adresse: string;
  /** `profiles.prenom` ; `null` si le compte n'a pas de ligne de profil (la table est facultative). */
  readonly prenom: string | null;
};

/**
 * `getClaims()` et non `getSession()` : la session vient d'un cookie, que le navigateur peut
 * écrire ; `getClaims()` vérifie la signature du jeton. Et non `getUser()` : le projet signe ses
 * jetons en ES256, la vérification se fait ici, avec la clé publique gardée en mémoire, sans
 * aller-retour vers Supabase Auth à chaque affichage (plan du 28/11, lot 1).
 *
 * `cache` : la barre et l'en-tête lisent le même compte, une seule lecture par requête.
 *
 * Le prénom est lu sous la politique `profiles_lecture_admin` (lecture seule, rôle `authenticated`).
 * Une lecture refusée ou vide ne bloque rien : l'avatar se replie sur l'initiale de l'adresse.
 */
export const lireCompteConnecte = cache(async (): Promise<CompteConnecte> => {
  const supabase = await creerClientAdmin();
  const { data } = await supabase.auth.getClaims();
  const identifiant = data?.claims.sub;

  if (data === null || identifiant === undefined) {
    return { adresse: "", prenom: null };
  }

  const { data: profil } = await supabase.from("profiles").select("prenom").eq("id", identifiant).maybeSingle();
  const adresse = data.claims.email;

  return { adresse: typeof adresse === "string" ? adresse : "", prenom: profil?.prenom ?? null };
});
