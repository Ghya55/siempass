"use client";

import type { FC } from "react";
import { CircleAlert, Lightbulb, Plus } from "lucide-react";
import { AdminScreen } from "@/app/components/admin-screen";
import { useCoque, useNaviguer } from "@/app/components/coque-contexte";
import { EmptyState } from "@/app/components/empty-state";
import { LeadListItem } from "@/app/components/lead-list-item";
import { MobileActionBar } from "@/app/components/mobile-action-bar";
import { MobileHeader } from "@/app/components/mobile-header";
import { MobileScreen } from "@/app/components/mobile-screen";
import { CHEMIN_NOUVEAU_LEAD, cheminDuLead } from "@/app/lib/chemins";
import { initialeDe, LIBELLE_DU_TYPE, TEXTES } from "./lead";
import type { ListeDesLeads } from "./leads-serveur";

export type LeadsListScreenProps = {
  liste: ListeDesLeads;
};

/* Liste « Leads » au téléphone (465:766 ; vide 465:1032 ; erreur 465:1046). Au-dessus du point
   de rupture, en attendant le tableau (PR 3), la même liste au milieu de la coque. */
export const LeadsListScreen: FC<LeadsListScreenProps> = ({ liste }) => {
  const naviguer = useNaviguer();
  const { annoncer } = useCoque();

  return (
    <AdminScreen>
      <MobileScreen
        actionBar={
          <MobileActionBar
            icon={<Plus aria-hidden="true" size={16} />}
            label="New lead"
            onClick={() => {
              naviguer(CHEMIN_NOUVEAU_LEAD);
            }}
          />
        }
        header={<MobileHeader kind="list" title="Leads" />}
      >
        {liste.statut === "erreur" && (
          <EmptyState icon={<CircleAlert size={24} />} title={TEXTES.echecDeLecture} />
        )}
        {liste.statut === "ok" && liste.lignes.length === 0 && (
          <EmptyState icon={<Lightbulb size={24} />} title={TEXTES.aucunLead} />
        )}
        {liste.statut === "ok" &&
          liste.lignes.map(({ lead, auteur }) => {
            const chemin = cheminDuLead(lead.id);

            return (
              <LeadListItem
                href={chemin}
                initial={initialeDe(auteur)}
                key={lead.id}
                name={lead.nom}
                onClick={() => {
                  annoncer(chemin);
                }}
                type={LIBELLE_DU_TYPE[lead.type]}
                visibility={lead.partage ? "shared" : "private"}
              />
            );
          })}
      </MobileScreen>
    </AdminScreen>
  );
};
