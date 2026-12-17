"use client";

import type { FC } from "react";
import { CircleAlert, Lightbulb, Plus } from "lucide-react";
import { AdminListPage, AdminScreen } from "@/app/components/admin-screen";
import { Button } from "@/app/components/button";
import { DeuxMisesEnPage, SurLeBureau } from "@/app/components/deux-mises-en-page";
import { EmptyState } from "@/app/components/empty-state";
import { FormAlert } from "@/app/components/form-alert";
import { LeadRow } from "@/app/components/lead-row";
import { LeadTableHeaderRow } from "@/app/components/lead-table-header-row";
import { PageHeader } from "@/app/components/page-header";
import { SidePanel } from "@/app/components/side-panel";
import { SidePanelSkeleton } from "@/app/components/squelettes";
import { TableCard } from "@/app/components/table-card";
import { useEstAuTelephone } from "@/app/components/use-est-au-telephone";
import { formatJourCourtInstant } from "@/app/lib/dates";
import { AUTEUR_INCONNU, LIBELLE_DU_TYPE, TEXTES } from "./lead";
import { LeadPanel } from "./lead-panel";
import { LeadSheet } from "./lead-sheet";
import { LeadsListScreen } from "./leads-list-screen";
import type { ListeDesLeads } from "./leads-serveur";
import { usePanneauDesLeads, type OuvertAuDepart, type PanneauDesLeadsActions } from "./use-panneau-des-leads";

export type LeadsScreenProps = {
  liste: ListeDesLeads;
  /* La fiche à ouvrir en arrivant (`?lead=`, ou une ancienne adresse du téléphone), ou `null`. */
  ouvertAuDepart: OuvertAuDepart;
};

/* Page « Leads » : une adresse, deux mises en page (specs/leads.md, détails techniques). Au
   téléphone, la liste du bloc 2 et la fiche en bottom sheet (blocs 3 et 4, LEAD-30) ; au bureau,
   le tableau et le panneau du bloc 5 (467:1586 tableau, 467:2151 vide, 467:2383 erreur, 467:5363
   panneau d'un lead, 467:5889 création). Un seul état de fiche pour les deux (`usePanneauDesLeads`),
   présenté selon la largeur : sa saisie ne doit exister qu'une fois, la largeur est donc lue dans
   le navigateur, et ni le panneau ni la sheet ne sont rendus avant (rendu serveur, hydratation).
   C'est aussi ce qui place l'entrée d'historique de la sheet après le nettoyage de `?lead=` à
   l'arrivée (`usePanneauDesLeads`). */
export const LeadsScreen: FC<LeadsScreenProps> = ({ liste, ouvertAuDepart }) => {
  const panneau = usePanneauDesLeads(ouvertAuDepart);
  const telephone = useEstAuTelephone();

  return (
    <AdminScreen
      panneau={
        telephone === false && (
          <SurLeBureau>
            <PanneauDuBureau panneau={panneau} />
          </SurLeBureau>
        )
      }
    >
      <DeuxMisesEnPage
        bureau={<TableauDesLeads liste={liste} panneau={panneau} />}
        telephone={<LeadsListScreen liste={liste} panneau={panneau} />}
      />
      {telephone === true && <LeadSheet panneau={panneau} />}
    </AdminScreen>
  );
};

type TableauDesLeadsProps = {
  liste: ListeDesLeads;
  panneau: PanneauDesLeadsActions;
};

/* Bloc 5 : du plus récent au plus ancien, ni recherche, ni tri, ni filtre. */
const TableauDesLeads: FC<TableauDesLeadsProps> = ({ liste, panneau }) => {
  const leadOuvert = idDuLeadOuvert(panneau);

  return (
    <AdminListPage
      entete={
        <PageHeader
          primaryAction={
            <Button
              icon={<Plus aria-hidden="true" size={16} />}
              label="New lead"
              onClick={panneau.creer}
              tone="primary"
            />
          }
          /* Le Figma (467:1586) ne met pas de compte sous le titre. */
          subtitle={null}
          title="Leads"
        />
      }
    >
      <TableCard>
        {/* Vide et erreur (467:2151, 467:2383) : la carte sans en-tête de colonnes. */}
        {liste.statut === "erreur" && <EmptyState icon={<CircleAlert size={24} />} title={TEXTES.echecDeLecture} />}
        {liste.statut === "ok" && liste.lignes.length === 0 && (
          <EmptyState icon={<Lightbulb size={24} />} title={TEXTES.aucunLead} />
        )}
        {liste.statut === "ok" && liste.lignes.length > 0 && (
          <>
            <LeadTableHeaderRow />
            {liste.lignes.map(({ lead, auteur }) => (
              <LeadRow
                added={formatJourCourtInstant(lead.created_at)}
                addedBy={auteur ?? AUTEUR_INCONNU}
                id={lead.id}
                key={lead.id}
                name={lead.nom}
                onSelect={(id) => {
                  panneau.ouvrir(id, lead.nom);
                }}
                selected={lead.id === leadOuvert}
                type={LIBELLE_DU_TYPE[lead.type]}
                visibility={lead.partage ? "shared" : "private"}
              />
            ))}
          </>
        )}
      </TableCard>
    </AdminListPage>
  );
};

type PanneauDuBureauProps = {
  panneau: PanneauDesLeadsActions;
};

const PanneauDuBureau: FC<PanneauDuBureauProps> = ({ panneau }) => {
  const etat = panneau.panneau;

  switch (etat.etat) {
    case "ferme":
      return null;
    case "chargement":
      return <SidePanelSkeleton onClose={panneau.fermer} title={etat.titre} />;
    case "echec":
      return (
        /* FIGMA-MANQUANT, SPEC-MANQUANTE: l'échec de lecture d'une fiche n'est ni dessiné ni
           écrit. Le texte d'échec de la liste (bloc 2), en tête d'un panneau vide. Attend Ghya. */
        <SidePanel
          closeLabel="Close"
          onClose={panneau.fermer}
          onSubmit={() => undefined}
          primaryAction={<Button disabled label="Save" tone="primary" type="submit" />}
          title={etat.titre}
        >
          <FormAlert message={TEXTES.echecDeLecture} />
        </SidePanel>
      );
    case "creation":
      return (
        <LeadPanel
          inscrireAbandon={panneau.inscrireAbandon}
          key={etat.leadId}
          mode={{ kind: "creation", leadId: etat.leadId }}
          onClose={panneau.fermer}
          onGone={panneau.disparu}
          onSaved={panneau.apresEnregistrement}
          onVisibilityChanged={panneau.rafraichir}
        />
      );
    case "fiche":
      return (
        <LeadPanel
          inscrireAbandon={panneau.inscrireAbandon}
          key={`${etat.fiche.lead.id}-${etat.version}`}
          mode={{ kind: "fiche", fiche: etat.fiche }}
          onClose={panneau.fermer}
          onGone={panneau.disparu}
          onSaved={panneau.apresEnregistrement}
          onVisibilityChanged={panneau.rafraichir}
        />
      );
    default:
      return assertNever(etat);
  }
};

function idDuLeadOuvert({ panneau }: PanneauDesLeadsActions): string | null {
  switch (panneau.etat) {
    case "chargement":
    case "echec":
      return panneau.leadId;
    case "fiche":
      return panneau.fiche.lead.id;
    case "ferme":
    case "creation":
      return null;
    default:
      return assertNever(panneau);
  }
}

function assertNever(valeur: never): never {
  throw new Error(`Cas non traité : ${JSON.stringify(valeur)}`);
}
