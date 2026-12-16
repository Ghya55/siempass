import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { MobileScreenSkeleton } from "@/app/components/squelettes";
import { CHEMIN_LEADS } from "@/app/lib/chemins";
import { LeadDetailScreen } from "../lead-detail-screen";
import { lireLeLead } from "../leads-serveur";

export const metadata: Metadata = {
  title: "Lead — SiemPass Admin",
  description: "A prospecting lead: notes, photos, who added it.",
};

type LeadPageProps = {
  params: Promise<{ id: string }>;
};

async function FicheDuLeadContenu({ params }: LeadPageProps) {
  const { id } = await params;
  const fiche = await lireLeLead(id);
  /* LEAD-20, LEAD-21 : un lead rendu privé par son auteur, ou supprimé, n'est plus visible : la
     fiche se ferme sur la liste, sans message. */
  if (fiche === null) {
    redirect(CHEMIN_LEADS);
  }

  return <LeadDetailScreen fiche={fiche} />;
}

export default function LeadPage(props: LeadPageProps) {
  return (
    <Suspense fallback={<MobileScreenSkeleton backHref={CHEMIN_LEADS} kind="inner" title="Lead" />}>
      <FicheDuLeadContenu {...props} />
    </Suspense>
  );
}
