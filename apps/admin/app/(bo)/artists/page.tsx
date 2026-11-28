import { Suspense } from "react";
import { ListPageSkeleton } from "@/app/components/squelettes";
import type { Metadata } from "next";
import { creerClientAdmin } from "@/app/lib/supabase-serveur";
import { ArtistsScreen } from "./artists-screen";

export const metadata: Metadata = {
  title: "Artists — SiemPass Admin",
  description: "Artists of the SiemPass network: add, list.",
};

async function ArtistsContenu() {
  const supabase = await creerClientAdmin();
  const { data, error } = await supabase
    .from("artists")
    .select("*")
    .order("created_at", { ascending: false });

  if (error !== null) {
    console.error("Lecture refusée — liste des artistes", error);
  }

  return (
    <ArtistsScreen
      artistes={data ?? []}
      chargementEchoue={error !== null}
    />
  );
}

/* La page rend tout de suite son squelette ; les données arrivent derrière `<Suspense>`, relues à
   chaque affichage (aucun cache). C'est ce qui rend la navigation instantanée (plan du 28/11, lot 1). */
export default function ArtistsPage() {
  return (
    <Suspense fallback={<ListPageSkeleton title="Artists" />}>
      <ArtistsContenu />
    </Suspense>
  );
}
