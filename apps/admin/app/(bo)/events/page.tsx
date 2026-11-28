import { Suspense } from "react";
import { ListPageSkeleton } from "@/app/components/squelettes";
import type { Metadata } from "next";
import { creerClientAdmin } from "@/app/lib/supabase-serveur";
import { EventsScreen } from "./events-screen";
import type { EvenementAffiche } from "./evenement";

export const metadata: Metadata = {
  title: "Events — SiemPass Admin",
  description: "Events of the SiemPass network: add, list, edit.",
};

async function EventsContenu() {
  const supabase = await creerClientAdmin();

  const [evenements, lieux] = await Promise.all([
    /* Bloc 2 : par date, la plus lointaine en tête. */
    supabase
      .from("events")
      .select("*")
      .order("jour", { ascending: false })
      .order("created_at", { ascending: false }),
    /* Le choix « Venue » propose tous les lieux, par nom (bloc 3, EVT-11). Deux requêtes plutôt
       qu'une jointure imbriquée : même raison que la page des ventes. */
    supabase.from("venues").select("id, nom").order("nom", { ascending: true }),
  ]);

  const erreur = evenements.error ?? lieux.error;

  if (erreur !== null) {
    console.error("Lecture refusée — liste des événements", erreur);
  }

  const nomsDesLieux = new Map((lieux.data ?? []).map(({ id, nom }) => [id, nom]));
  const affiches: EvenementAffiche[] = (evenements.data ?? []).map((evenement) => ({
    ...evenement,
    lieuNom: nomsDesLieux.get(evenement.lieu_id) ?? "",
  }));

  return (
    <EventsScreen
      chargementEchoue={erreur !== null}
      evenements={affiches}
      lieux={lieux.data ?? []}
    />
  );
}

/* La page rend tout de suite son squelette ; les données arrivent derrière `<Suspense>`, relues à
   chaque affichage (aucun cache). C'est ce qui rend la navigation instantanée (plan du 28/11, lot 1). */
export default function EventsPage() {
  return (
    <Suspense fallback={<ListPageSkeleton title="Events" />}>
      <EventsContenu />
    </Suspense>
  );
}
