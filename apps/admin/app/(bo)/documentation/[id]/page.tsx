import { Suspense } from "react";
import { EditorPageSkeleton } from "@/app/components/squelettes";
import type { Metadata } from "next";
import { creerClientAdmin } from "@/app/lib/supabase-serveur";
import { ancetres, estUnIdentifiant, type ElementDeLArbre } from "../arbre";
import { assainirBlocs } from "@siempass/feature-documentation-editor/blocs";
import { DocumentationPageScreen, type PageOuverte } from "./documentation-page-screen";

export const metadata: Metadata = {
  title: "Documentation — SiemPass Admin",
  description: "An internal page of the company.",
};

type DocumentationPageProps = {
  params: Promise<{ id: string }>;
};

async function DocumentationContenu({ params }: DocumentationPageProps) {
  const { id } = await params;

  return (
    <DocumentationPageScreen
      page={estUnIdentifiant(id) ? await lirePage(id) : { etat: "introuvable" }}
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

/* La page rend tout de suite son squelette ; les données arrivent derrière `<Suspense>`, relues à
   chaque affichage (aucun cache). C'est ce qui rend la navigation instantanée (plan du 28/11, lot 1). */
export default function DocumentationPage(props: DocumentationPageProps) {
  return (
    <Suspense fallback={<EditorPageSkeleton />}>
      <DocumentationContenu {...props} />
    </Suspense>
  );
}
