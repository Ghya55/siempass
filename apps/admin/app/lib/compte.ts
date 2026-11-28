import type { SiemPassSupabaseClient } from "@siempass/db";

/** Le compte connecté, tel que la coque l'affiche (adresse dans la barre, initiale dans l'avatar). */
export type CompteConnecte = {
  /** Vide seulement si la session s'est éteinte entre le proxy et la page. */
  readonly adresse: string;
  /** `profiles.prenom` ; `null` si le compte n'a pas de ligne de profil (la table est facultative). */
  readonly prenom: string | null;
};

/**
 * `getUser()` et non `getSession()` : la session vient d'un cookie, que le navigateur peut écrire ;
 * `getUser()` fait vérifier le jeton par Supabase.
 * Le prénom est lu sous la politique `profiles_lecture_admin` (lecture seule, rôle `authenticated`).
 * Une lecture refusée ou vide ne bloque rien : l'avatar se replie sur l'initiale de l'adresse.
 */
export async function lireCompteConnecte(supabase: SiemPassSupabaseClient): Promise<CompteConnecte> {
  const { data: session } = await supabase.auth.getUser();
  const utilisateur = session.user;

  if (utilisateur === null) {
    return { adresse: "", prenom: null };
  }

  const { data: profil } = await supabase.from("profiles").select("prenom").eq("id", utilisateur.id).maybeSingle();

  return { adresse: utilisateur.email ?? "", prenom: profil?.prenom ?? null };
}
