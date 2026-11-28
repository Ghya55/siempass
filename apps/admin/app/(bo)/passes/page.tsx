import { Suspense } from "react";
import { ListPageSkeleton } from "@/app/components/squelettes";
import type { Metadata } from "next";
import { jourCourant } from "@/app/lib/dates";
import { creerClientAdmin } from "@/app/lib/supabase-serveur";
import type { Offre } from "./offre";
import { PassesScreen } from "./passes-screen";

export const metadata: Metadata = {
  title: "Passes — SiemPass Admin",
  description: "The pass catalogue: compose, publish, take back to draft.",
};

async function PassesContenu() {
  const supabase = await creerClientAdmin();

  /* Cinq lectures plutôt que des jointures imbriquées : quelques dizaines de passes (bloc 1), et
     le typage d'une relation imbriquée se tient à la main dans `database.types.ts`. */
  const [offres, listesLieux, listesEvenements, lieux, evenements] = await Promise.all([
    /* CAT-2 : du plus récent au plus ancien. */
    supabase.from("pass_offers").select("*").order("created_at", { ascending: false }),
    supabase.from("pass_offer_venues").select("offre_id, lieu_id"),
    supabase.from("pass_offer_events").select("offre_id, evenement_id"),
    /* CAT-7 : tous les lieux, brouillons compris, par nom. */
    supabase.from("venues").select("id, nom, etat").order("nom", { ascending: true }),
    /* CAT-8 : tous les événements, dans l'ordre de la page Events (la date la plus lointaine en tête). */
    supabase
      .from("events")
      .select("id, nom, jour")
      .order("jour", { ascending: false })
      .order("created_at", { ascending: false }),
  ]);

  const erreur = offres.error ?? listesLieux.error ?? listesEvenements.error ?? lieux.error ?? evenements.error;

  if (erreur !== null) {
    console.error("Lecture refusée — catalogue des passes", erreur);
  }

  const catalogue: Offre[] = (offres.data ?? []).map((offre) => ({
    ...offre,
    lieux: (listesLieux.data ?? []).filter((ligne) => ligne.offre_id === offre.id).map((ligne) => ligne.lieu_id),
    evenements: (listesEvenements.data ?? [])
      .filter((ligne) => ligne.offre_id === offre.id)
      .map((ligne) => ligne.evenement_id),
  }));

  return (
    <PassesScreen
      aujourdhui={jourCourant(new Date())}
      chargementEchoue={erreur !== null}
      choix={{ lieux: lieux.data ?? [], evenements: evenements.data ?? [] }}
      offres={catalogue}
    />
  );
}

/* La page rend tout de suite son squelette ; les données arrivent derrière `<Suspense>`, relues à
   chaque affichage (aucun cache). C'est ce qui rend la navigation instantanée (plan du 28/11, lot 1). */
export default function PassesPage() {
  return (
    <Suspense fallback={<ListPageSkeleton title="Passes" />}>
      <PassesContenu />
    </Suspense>
  );
}
