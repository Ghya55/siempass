import { randomUUID } from "node:crypto";
import { Suspense } from "react";
import type { Metadata } from "next";
import { connection } from "next/server";
import { MobileScreenSkeleton } from "@/app/components/squelettes";
import { CHEMIN_LEADS } from "@/app/lib/chemins";
import { LeadFormScreen } from "../lead-form-screen";

export const metadata: Metadata = {
  title: "New lead — SiemPass Admin",
  description: "Note a venue, a person or an idea in under 30 seconds.",
};

/* L'identifiant du lead est tiré avant « Save » : les photos partent dès qu'elles sont choisies,
   dans le dossier du lead (LEAD-17, migration 20261216100000). Un identifiant par affichage de
   l'écran, jamais un identifiant figé au build. */
async function NouveauLead() {
  await connection();

  return <LeadFormScreen leadId={randomUUID()} mode="creation" />;
}

export default function NewLeadPage() {
  return (
    <Suspense fallback={<MobileScreenSkeleton backHref={CHEMIN_LEADS} kind="inner" title="New lead" />}>
      <NouveauLead />
    </Suspense>
  );
}
