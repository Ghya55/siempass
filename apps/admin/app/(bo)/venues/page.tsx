import { Suspense } from "react";
import { ListPageSkeleton } from "@/app/components/squelettes";
import type { Metadata } from "next";
import { PARAMETRE_PARTENAIRE } from "@/app/lib/chemins";
import { creerClientAdmin } from "@/app/lib/supabase-serveur";
import { COLONNES_DU_LIEU, type Lieu, type PartenaireDuLieu } from "./lieu";
import { VenuesScreen } from "./venues-screen";

export const metadata: Metadata = {
  title: "Venues — SiemPass Admin",
  description: "Venues of the SiemPass network: create, fill in, publish.",
};

type VenuesPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

async function VenuesContenu({ searchParams }: VenuesPageProps) {
  const parametres = await searchParams;
  const filtre = parametres[PARAMETRE_PARTENAIRE];

  const supabase = await creerClientAdmin();

  /* Ordre du tableau : le plus récent d'abord ; partenaires par prénom (validés par Ghya le
     15/11). */
  const [venues, partners] = await Promise.all([
    supabase.from("venues").select(COLONNES_DU_LIEU).order("created_at", { ascending: false }),
    /* Les noms des partenaires : colonne « Partner », filtre et liste déroulante de la fiche. */
    supabase
      .from("partners")
      .select("id, contact_prenom, contact_nom")
      .order("contact_prenom", { ascending: true }),
  ]);

  const partenaires: PartenaireDuLieu[] = partners.data ?? [];
  /* `?partner=` ne va jamais tel quel à la base : il désigne un partenaire de la liste lue, ou
     rien. Valeur qui n'est pas un identifiant, ou partenaire inconnu : la page sans filtre. */
  const partenaireFiltre = partenaires.find((partenaire) => partenaire.id === filtre) ?? null;
  /* VEN-33 : filtrée, la page montre les lieux de ce partenaire et eux seuls. */
  const lieux: Lieu[] = (venues.data ?? []).filter(
    (lieu) => partenaireFiltre === null || lieu.partenaire_id === partenaireFiltre.id,
  );
  const erreur = venues.error ?? partners.error;

  return (
    <VenuesScreen
      erreurChargement={erreur === null ? null : erreur.message}
      lieux={lieux}
      partenaireFiltre={partenaireFiltre}
      partenaires={partenaires}
    />
  );
}

/* La page rend tout de suite son squelette ; les données arrivent derrière `<Suspense>`, relues à
   chaque affichage (aucun cache). C'est ce qui rend la navigation instantanée (plan du 28/11, lot 1). */
export default function VenuesPage(props: VenuesPageProps) {
  return (
    <Suspense fallback={<ListPageSkeleton title="Venues" />}>
      <VenuesContenu {...props} />
    </Suspense>
  );
}
