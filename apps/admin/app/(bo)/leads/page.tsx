import { Suspense } from "react";
import type { Metadata } from "next";
import { MobileScreenSkeleton } from "@/app/components/squelettes";
import { lireLesLeads } from "./leads-serveur";
import { LeadsListScreen } from "./leads-list-screen";

export const metadata: Metadata = {
  title: "Leads — SiemPass Admin",
  description: "Prospecting notes of the SiemPass team: venues spotted, people met, ideas.",
};

async function LeadsContenu() {
  const liste = await lireLesLeads();

  return <LeadsListScreen liste={liste} />;
}

/* Bloc 2 de specs/leads.md. Le squelette tout de suite, les leads derrière `<Suspense>`, relus à
   chaque affichage (plan du 28/11, lot 1). */
export default function LeadsPage() {
  return (
    <Suspense fallback={<MobileScreenSkeleton kind="list" title="Leads" />}>
      <LeadsContenu />
    </Suspense>
  );
}
