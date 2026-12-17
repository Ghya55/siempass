"use client";

import type { FC } from "react";
import { CircleAlert, Lightbulb, Plus } from "lucide-react";
import { EmptyState } from "@/app/components/empty-state";
import { LeadListItem } from "@/app/components/lead-list-item";
import { MobileActionBar } from "@/app/components/mobile-action-bar";
import { MobileHeader } from "@/app/components/mobile-header";
import { MobileScreen } from "@/app/components/mobile-screen";
import { cheminDuPanneauDuLead } from "@/app/lib/chemins";
import { initialeDe, LIBELLE_DU_TYPE, TEXTES } from "./lead";
import type { ListeDesLeads } from "./leads-serveur";
import type { PanneauDesLeadsActions } from "./use-panneau-des-leads";

export type LeadsListScreenProps = {
  liste: ListeDesLeads;
  panneau: PanneauDesLeadsActions;
};

/* Liste « Leads » au téléphone (465:766, sheet fermée 522:3232 ; vide 465:1032 ; erreur 465:1046).
   Posée dans la coque par `LeadsScreen`, qui montre le tableau à sa place au-dessus du point de
   rupture. « New lead » et un toucher sur une ligne ouvrent la bottom sheet (`LeadSheet`). */
export const LeadsListScreen: FC<LeadsListScreenProps> = ({ liste, panneau }) => {
  return (
    <MobileScreen
      actionBar={
        <MobileActionBar
          icon={<Plus aria-hidden="true" size={16} />}
          label="New lead"
          onClick={panneau.creer}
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
          return (
            <LeadListItem
              /* L'adresse de la fiche, pour l'ouvrir dans un nouvel onglet ; un toucher ouvre la
                 sheet sans quitter la page. */
              href={cheminDuPanneauDuLead(lead.id)}
              initial={initialeDe(auteur)}
              key={lead.id}
              name={lead.nom}
              onClick={(evenement) => {
                if (evenement.metaKey || evenement.ctrlKey || evenement.shiftKey) {
                  return;
                }
                evenement.preventDefault();
                panneau.ouvrir(lead.id, lead.nom);
              }}
              type={LIBELLE_DU_TYPE[lead.type]}
              visibility={lead.partage ? "shared" : "private"}
            />
          );
        })}
    </MobileScreen>
  );
};
