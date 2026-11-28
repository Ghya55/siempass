import type { Metadata } from "next";
import { lireCompteConnecte } from "../../lib/compte";
import { creerClientAdmin } from "../../lib/supabase-serveur";
import { lireCorbeille } from "../actions";
import { TrashScreen } from "./trash-screen";

export const metadata: Metadata = {
  title: "Trash — SiemPass Admin",
  description: "Deleted pages and folders of Documentation.",
};

/* Relue à chaque affichage : après « Restore » ou « Delete permanently », `router.refresh()`. */
export const dynamic = "force-dynamic";

export default async function TrashPage() {
  const supabase = await creerClientAdmin();
  const compte = await lireCompteConnecte(supabase);
  const corbeille = await lireCorbeille();

  return (
    <TrashScreen
      adresseConnectee={compte.adresse}
      elements={corbeille.statut === "ok" ? corbeille.valeur : []}
      lectureEchouee={corbeille.statut === "erreur"}
      prenomConnecte={compte.prenom}
    />
  );
}
