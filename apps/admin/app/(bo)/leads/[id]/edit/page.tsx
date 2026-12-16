import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { MobileScreenSkeleton } from "@/app/components/squelettes";
import { CHEMIN_LEADS } from "@/app/lib/chemins";
import { LeadFormScreen } from "../../lead-form-screen";
import { lireLeLead } from "../../leads-serveur";

export const metadata: Metadata = {
  title: "Edit lead — SiemPass Admin",
  description: "Complete a lead: type, Google Maps link, notes, photos.",
};

type EditLeadPageProps = {
  params: Promise<{ id: string }>;
};

async function ModificationDuLead({ params }: EditLeadPageProps) {
  const { id } = await params;
  const fiche = await lireLeLead(id);
  /* LEAD-20, LEAD-21 : un lead qui n'est plus visible ramène à la liste, sans message. */
  if (fiche === null) {
    redirect(CHEMIN_LEADS);
  }

  return <LeadFormScreen fiche={fiche} mode="modification" />;
}

export default function EditLeadPage(props: EditLeadPageProps) {
  return (
    /* Le squelette est rendu sans attendre l'adresse : son retour mène à la liste. */
    <Suspense fallback={<MobileScreenSkeleton backHref={CHEMIN_LEADS} kind="inner" title="Edit lead" />}>
      <ModificationDuLead {...props} />
    </Suspense>
  );
}

