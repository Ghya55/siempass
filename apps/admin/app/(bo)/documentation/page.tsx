import type { Metadata } from "next";
import { DocumentationHomeScreen } from "./documentation-home-screen";

export const metadata: Metadata = {
  title: "Documentation — SiemPass Admin",
  description: "Internal pages of the company: folders and pages.",
};

/* Aucune donnée lue ici : l'arbre vient du magasin de la barre latérale, côté navigateur. */
export default function DocumentationPage() {
  return <DocumentationHomeScreen />;
}
