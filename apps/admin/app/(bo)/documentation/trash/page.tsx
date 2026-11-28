import { Suspense } from "react";
import { ListPageSkeleton } from "@/app/components/squelettes";
import type { Metadata } from "next";
import { lireCorbeille } from "../actions";
import { TrashScreen } from "./trash-screen";

export const metadata: Metadata = {
  title: "Trash — SiemPass Admin",
  description: "Deleted pages and folders of Documentation.",
};

async function TrashContenu() {
  const corbeille = await lireCorbeille();

  return (
    <TrashScreen
      elements={corbeille.statut === "ok" ? corbeille.valeur : []}
      lectureEchouee={corbeille.statut === "erreur"}
    />
  );
}

/* La page rend tout de suite son squelette ; les données arrivent derrière `<Suspense>`, relues à
   chaque affichage (aucun cache). C'est ce qui rend la navigation instantanée (plan du 28/11, lot 1). */
export default function TrashPage() {
  return (
    <Suspense fallback={<ListPageSkeleton title="Trash" />}>
      <TrashContenu />
    </Suspense>
  );
}
