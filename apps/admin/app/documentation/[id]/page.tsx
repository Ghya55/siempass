import type { Metadata } from "next";
import { lireCompteConnecte } from "../../lib/compte";
import { creerClientAdmin } from "../../lib/supabase-serveur";
import { ancetres, estUnIdentifiant, type ElementDeLArbre } from "../arbre";
import { assainirBlocs } from "@siempass/feature-documentation-editor/blocs";
import { DocumentationPageScreen, type PageOuverte } from "./documentation-page-screen";

export const metadata: Metadata = {
  title: "Documentation — SiemPass Admin",
  description: "An internal page of the company.",
};

/* DOC-18 : rouverte, une page montre la dernière version enregistrée, jamais un cache. */
export const dynamic = "force-dynamic";

type DocumentationPageProps = {
  params: Promise<{ id: string }>;
};

export default async function DocumentationPage({ params }: DocumentationPageProps) {
  const { id } = await params;
  const supabase = await creerClientAdmin();
  const compte = await lireCompteConnecte(supabase);

  return (
    <DocumentationPageScreen
      adresseConnectee={compte.adresse}
      page={estUnIdentifiant(id) ? await lirePage(id) : { etat: "introuvable" }}
      prenomConnecte={compte.prenom}
    />
  );
}

async function lirePage(id: string): Promise<PageOuverte> {
  const supabase = await creerClientAdmin();
  const [page, dossiers] = await Promise.all([
    supabase.from("doc_pages").select("id, titre, blocs, dossier_id, supprime_le").eq("id", id).maybeSingle(),
    supabase.from("doc_folders").select("id, nom, parent_id, supprime_le"),
  ]);

  if (page.error !== null || dossiers.error !== null) {
    console.error("Lecture refusée — page de Documentation", page.error ?? dossiers.error);
    return { etat: "erreur" };
  }

  /* DOC-22 : une page qui n'existe pas, ou plus. */
  if (page.data === null) {
    return { etat: "introuvable" };
  }

  const contenu = { titre: page.data.titre, blocs: assainirBlocs(page.data.blocs) };

  return {
    etat: "ouverte",
    id: page.data.id,
    contenu,
    aLaCorbeille: elementALaCorbeille(page.data, dossiers.data),
  };
}

/**
 * DOC-46 : la page est à la corbeille, elle-même ou par un de ses dossiers. Rend ce que
 * « Restore » remet : la page, ou le dossier le plus proche qui est à la corbeille.
 */
function elementALaCorbeille(
  page: { id: string; dossier_id: string | null; supprime_le: string | null },
  lignes: readonly { id: string; nom: string; parent_id: string | null; supprime_le: string | null }[],
): ElementDeLArbre | null {
  if (page.supprime_le !== null) {
    return { genre: "page", id: page.id };
  }

  const dossiers = lignes.map((ligne) => ({ id: ligne.id, nom: ligne.nom, parentId: ligne.parent_id }));
  const aLaCorbeille = new Set(lignes.filter((ligne) => ligne.supprime_le !== null).map((ligne) => ligne.id));
  const chaine = ancetres(dossiers, page.dossier_id);
  const dossier = chaine.find((id) => aLaCorbeille.has(id));

  return dossier === undefined ? null : { genre: "dossier", id: dossier };
}
