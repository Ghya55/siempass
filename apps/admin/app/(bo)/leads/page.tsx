import { Suspense } from "react";
import type { Metadata } from "next";
import { LeadsPageSkeleton } from "@/app/components/squelettes";
import { PANNEAU_NOUVEAU_LEAD, PARAMETRE_LEAD } from "@/app/lib/chemins";
import { estUnIdentifiant } from "./lead";
import { lireLesLeads, type ListeDesLeads } from "./leads-serveur";
import { LeadsScreen } from "./leads-screen";
import type { OuvertAuDepart } from "./use-panneau-des-leads";

export const metadata: Metadata = {
  title: "Leads — SiemPass Admin",
  description: "Prospecting notes of the SiemPass team: venues spotted, people met, ideas.",
};

type LeadsPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

async function LeadsContenu({ searchParams }: LeadsPageProps) {
  const [parametres, liste] = await Promise.all([searchParams, lireLesLeads()]);

  return <LeadsScreen liste={liste} ouvertAuDepart={panneauDemande(parametres[PARAMETRE_LEAD], liste)} />;
}

/* `?lead=` ne va jamais tel quel à la base : un identifiant bien formé ou la création, sinon
   rien. Le lead lui-même est relu avec les droits du compte à l'ouverture du panneau. */
function panneauDemande(valeur: string | string[] | undefined, liste: ListeDesLeads): OuvertAuDepart {
  if (valeur === PANNEAU_NOUVEAU_LEAD) {
    return { etat: "creation" };
  }
  if (typeof valeur !== "string" || !estUnIdentifiant(valeur)) {
    return null;
  }
  const ligne = liste.statut === "ok" ? liste.lignes.find(({ lead }) => lead.id === valeur) : undefined;

  return { etat: "fiche", leadId: valeur, titre: ligne?.lead.nom ?? "Lead" };
}

/* Blocs 2 et 5 de specs/leads.md. Le squelette tout de suite (le tableau au bureau, la liste au
   téléphone), les leads derrière `<Suspense>`, relus à chaque affichage (plan du 28/11, lot 1). */
export default function LeadsPage(props: LeadsPageProps) {
  return (
    <Suspense fallback={<LeadsPageSkeleton />}>
      <LeadsContenu {...props} />
    </Suspense>
  );
}
