"use server";

import type { SiemPassSupabaseClient, Tables } from "@siempass/db";
import { echecEnregistrement, type EchecEcriture, type ResultatEcriture } from "@/app/lib/ecriture";
import { creerClientAdmin } from "@/app/lib/supabase-serveur";
import {
  ancetres,
  NOM_DE_DOSSIER_PAR_DEFAUT,
  nomAffiche,
  type Arbre,
  type Dossier,
  type ElementDeLArbre,
} from "./arbre";
import { assainirBlocs, blocsEnJson, type ContenuDePage } from "@siempass/feature-documentation-editor/blocs";

/* Les écritures passent par le rôle `authenticated`, session lue dans les cookies de la requête
   (DOC-1). Le message de la base ne sort jamais d'ici (DOC-16) : `echecEnregistrement` le garde
   pour les logs. */

type LigneDossier = Pick<Tables<"doc_folders">, "id" | "nom" | "parent_id" | "supprime_le">;
type LignePage = Pick<Tables<"doc_pages">, "id" | "titre" | "dossier_id" | "supprime_le">;

export type ResultatLecture<Valeur> = { readonly statut: "ok"; readonly valeur: Valeur } | { readonly statut: "erreur" };

export type ResultatCreation = { readonly statut: "ok"; readonly id: string } | EchecEcriture;

/** Ce que la corbeille montre (DOC-40) : une ligne par élément supprimé. */
export type ElementDeLaCorbeille = ElementDeLArbre & { readonly nom: string };

/* ── Lire ───────────────────────────────────────────────────────────────────── */

async function lireLignes(supabase: SiemPassSupabaseClient): Promise<{ dossiers: LigneDossier[]; pages: LignePage[] }> {
  const [dossiers, pages] = await Promise.all([
    supabase.from("doc_folders").select("id, nom, parent_id, supprime_le"),
    supabase.from("doc_pages").select("id, titre, dossier_id, supprime_le"),
  ]);

  if (dossiers.error !== null || pages.error !== null) {
    throw new LectureRefuseeError({ cause: dossiers.error ?? pages.error });
  }

  return { dossiers: dossiers.data, pages: pages.data };
}

class LectureRefuseeError extends Error {
  constructor(options: { cause: unknown }) {
    super("Lecture de Documentation refusée", options);
  }
}

/** Les dossiers vivants : ni eux ni un de leurs ancêtres ne sont à la corbeille (DOC-40). */
function dossiersDeLArbre(lignes: readonly LigneDossier[]): Dossier[] {
  const tous: Dossier[] = lignes.map((ligne) => ({ id: ligne.id, nom: ligne.nom, parentId: ligne.parent_id }));
  const aLaCorbeille = new Set(lignes.filter((ligne) => ligne.supprime_le !== null).map((ligne) => ligne.id));

  return tous.filter(
    (dossier) => !aLaCorbeille.has(dossier.id) && ancetres(tous, dossier.parentId).every((id) => !aLaCorbeille.has(id)),
  );
}

function arbreDesLignes(lignes: { dossiers: readonly LigneDossier[]; pages: readonly LignePage[] }): Arbre {
  const dossiers = dossiersDeLArbre(lignes.dossiers);
  const vivants = new Set(dossiers.map((dossier) => dossier.id));
  const pages = lignes.pages
    .filter((page) => page.supprime_le === null && (page.dossier_id === null || vivants.has(page.dossier_id)))
    .map((page) => ({ id: page.id, titre: page.titre, dossierId: page.dossier_id }));

  return { dossiers, pages };
}

/** L'arbre de la barre (DOC-4). Un échec de lecture se montre sous « Documentation » (DOC-23). */
export async function lireArbre(): Promise<ResultatLecture<Arbre>> {
  try {
    const supabase = await creerClientAdmin();
    return { statut: "ok", valeur: arbreDesLignes(await lireLignes(supabase)) };
  } catch (erreur) {
    console.error("Lecture refusée — arbre de Documentation", erreur);
    return { statut: "erreur" };
  }
}

/** La corbeille (DOC-40), du plus récent au plus ancien. */
export async function lireCorbeille(): Promise<ResultatLecture<ElementDeLaCorbeille[]>> {
  const supabase = await creerClientAdmin();
  const [dossiers, pages] = await Promise.all([
    supabase.from("doc_folders").select("id, nom, supprime_le").not("supprime_le", "is", null),
    supabase.from("doc_pages").select("id, titre, supprime_le").not("supprime_le", "is", null),
  ]);

  if (dossiers.error !== null || pages.error !== null) {
    console.error("Lecture refusée — corbeille de Documentation", dossiers.error ?? pages.error);
    return { statut: "erreur" };
  }

  const elements = [
    ...dossiers.data.map((ligne) => ({ genre: "dossier" as const, id: ligne.id, nom: ligne.nom, le: ligne.supprime_le ?? "" })),
    ...pages.data.map((ligne) => ({ genre: "page" as const, id: ligne.id, nom: nomAffiche(ligne.titre), le: ligne.supprime_le ?? "" })),
  ].toSorted((a, b) => b.le.localeCompare(a.le));

  return { statut: "ok", valeur: elements.map(({ genre, id, nom }) => ({ genre, id, nom })) };
}

/* ── Créer (DOC-7, DOC-8) ───────────────────────────────────────────────────── */

export async function creerPage(dossierId: string | null): Promise<ResultatCreation> {
  const supabase = await creerClientAdmin();
  const { data, error } = await supabase.from("doc_pages").insert({ dossier_id: dossierId }).select("id").single();

  return error === null ? { statut: "ok", id: data.id } : echecEnregistrement("création d'une page", error);
}

export async function creerDossier(parentId: string | null): Promise<ResultatCreation> {
  const supabase = await creerClientAdmin();
  const { data, error } = await supabase
    .from("doc_folders")
    .insert({ nom: NOM_DE_DOSSIER_PAR_DEFAUT, parent_id: parentId })
    .select("id")
    .single();

  return error === null ? { statut: "ok", id: data.id } : echecEnregistrement("création d'un dossier", error);
}

/* ── Renommer (DOC-8, DOC-20) ───────────────────────────────────────────────── */

/** Un nom vide ne s'écrit pas : l'arbre garde le précédent (DOC-20). */
export async function renommer(element: ElementDeLArbre, nom: string): Promise<ResultatEcriture> {
  const supabase = await creerClientAdmin();

  if (element.genre === "page") {
    const { error } = await supabase
      .from("doc_pages")
      .update({ titre: nom, modifie_le: new Date().toISOString() })
      .eq("id", element.id);
    return error === null ? { statut: "ok" } : echecEnregistrement("renommage d'une page", error);
  }

  if (nom.trim() === "") {
    return { statut: "ok" };
  }

  const { error } = await supabase.from("doc_folders").update({ nom }).eq("id", element.id);
  return error === null ? { statut: "ok" } : echecEnregistrement("renommage d'un dossier", error);
}

/* ── Dupliquer (DOC-38) ─────────────────────────────────────────────────────── */

export async function dupliquer(element: ElementDeLArbre): Promise<ResultatEcriture> {
  const supabase = await creerClientAdmin();
  const { error } =
    element.genre === "page"
      ? await supabase.rpc("dupliquer_doc_page", { page_id: element.id })
      : await supabase.rpc("dupliquer_doc_folder", { dossier_id: element.id });

  return error === null ? { statut: "ok" } : echecEnregistrement("duplication dans Documentation", error);
}

/* ── Déplacer (DOC-39) ──────────────────────────────────────────────────────── */

/** La base refuse un dossier rangé dans sa propre branche (déclencheur `doc_folders_sans_cycle`). */
export async function deplacer(element: ElementDeLArbre, destination: string | null): Promise<ResultatEcriture> {
  const supabase = await creerClientAdmin();
  const { error } =
    element.genre === "page"
      ? await supabase.from("doc_pages").update({ dossier_id: destination }).eq("id", element.id)
      : await supabase.from("doc_folders").update({ parent_id: destination }).eq("id", element.id);

  return error === null ? { statut: "ok" } : echecEnregistrement("déplacement dans Documentation", error);
}

/* ── Corbeille (DOC-40 à DOC-42, DOC-45) ────────────────────────────────────── */

export async function mettreALaCorbeille(element: ElementDeLArbre): Promise<ResultatEcriture> {
  const supabase = await creerClientAdmin();
  const supprimeLe = new Date().toISOString();
  const { error } =
    element.genre === "page"
      ? await supabase.from("doc_pages").update({ supprime_le: supprimeLe }).eq("id", element.id)
      : await supabase.from("doc_folders").update({ supprime_le: supprimeLe }).eq("id", element.id);

  return error === null ? { statut: "ok" } : echecEnregistrement("mise à la corbeille", error);
}

/**
 * DOC-41 : l'élément revient dans son dossier d'origine. DOC-45 : si ce dossier n'est plus dans
 * l'arbre (à la corbeille, lui ou un ancêtre, ou effacé), il revient à la racine.
 */
export async function restaurer(element: ElementDeLArbre): Promise<ResultatEcriture> {
  try {
    const supabase = await creerClientAdmin();
    const lignes = await lireLignes(supabase);
    const vivants = new Set(dossiersDeLArbre(lignes.dossiers).map((dossier) => dossier.id));
    const origine =
      element.genre === "page"
        ? lignes.pages.find((page) => page.id === element.id)?.dossier_id
        : lignes.dossiers.find((dossier) => dossier.id === element.id)?.parent_id;
    const destination = origine != null && vivants.has(origine) ? origine : null;

    const { error } =
      element.genre === "page"
        ? await supabase.from("doc_pages").update({ supprime_le: null, dossier_id: destination }).eq("id", element.id)
        : await supabase.from("doc_folders").update({ supprime_le: null, parent_id: destination }).eq("id", element.id);

    return error === null ? { statut: "ok" } : echecEnregistrement("restauration depuis la corbeille", error);
  } catch (erreur) {
    return echecEnregistrement("restauration depuis la corbeille", erreur);
  }
}

/** DOC-42 : un dossier part avec ce qu'il contenait (fonction `effacer_doc_folder`). */
export async function effacerDefinitivement(element: ElementDeLArbre): Promise<ResultatEcriture> {
  const supabase = await creerClientAdmin();
  const { error } =
    element.genre === "page"
      ? await supabase.from("doc_pages").delete().eq("id", element.id)
      : await supabase.rpc("effacer_doc_folder", { dossier_id: element.id });

  return error === null ? { statut: "ok" } : echecEnregistrement("effacement définitif", error);
}

/* ── Enregistrer une page (DOC-13, DOC-18, DOC-47) ──────────────────────────── */

/**
 * Remplace le titre et les blocs : le dernier enregistrement gagne (DOC-18). Les blocs sont
 * assainis ici, quoi que le navigateur envoie (DOC-11). Une page effacée entre-temps n'a plus de
 * ligne à modifier : c'est un échec, « Couldn't save » (DOC-47).
 */
export async function enregistrerPage(pageId: string, contenu: ContenuDePage): Promise<ResultatEcriture> {
  const supabase = await creerClientAdmin();
  const { data, error } = await supabase
    .from("doc_pages")
    .update({
      titre: typeof contenu.titre === "string" ? contenu.titre : "",
      blocs: blocsEnJson(assainirBlocs(contenu.blocs)),
      modifie_le: new Date().toISOString(),
    })
    .eq("id", pageId)
    .select("id");

  if (error !== null) {
    return echecEnregistrement("enregistrement d'une page", error);
  }

  return data.length === 1 ? { statut: "ok" } : echecEnregistrement("enregistrement d'une page", `page absente : ${pageId}`);
}
