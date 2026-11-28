import type { Metadata } from "next";
import { lireCompteConnecte } from "../lib/compte";
import { creerClientAdmin } from "../lib/supabase-serveur";
import { DocumentationHomeScreen } from "./documentation-home-screen";

export const metadata: Metadata = {
  title: "Documentation — SiemPass Admin",
  description: "Internal pages of the company: folders and pages.",
};

export const dynamic = "force-dynamic";

export default async function DocumentationPage() {
  const supabase = await creerClientAdmin();
  const compte = await lireCompteConnecte(supabase);

  return <DocumentationHomeScreen adresseConnectee={compte.adresse} prenomConnecte={compte.prenom} />;
}
