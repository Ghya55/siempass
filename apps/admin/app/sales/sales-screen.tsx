import type { FC } from "react";
import { CircleAlert, Receipt } from "lucide-react";
import { AdminListPage, AdminShell } from "../components/admin-shell";
import { EmptyState } from "../components/empty-state";
import { PageHeader } from "../components/page-header";
import { TableCard, TableCardHeader, TableCell } from "../components/table-card";
import { LARGEUR_COLONNE_SALES, SaleRow } from "./sale-row";
import type { VenteAffichee } from "./vente";

export type SalesScreenProps = {
  ventes: VenteAffichee[];
  chargementEchoue: boolean;
  adresseConnectee: string;
  /** Prénom du compte connecté, pour l'avatar de l'en-tête ; `null` s'il n'a pas de profil. */
  prenomConnecte: string | null;
};

/**
 * Page « Sales » (311:1737 tableau, 311:1981 vide, 311:2111 erreur de lecture) : les passes
 * vendus, un par ligne, en lecture seule (PASS-1). Ni panneau (PASS-3), ni suppression (PASS-6),
 * ni remise à zéro (PASS-7).
 *
 * Pas de colonne du porteur : on ne recueille rien à l'achat (PASS-5).
 */
export const SalesScreen: FC<SalesScreenProps> = ({ ventes, chargementEchoue, adresseConnectee, prenomConnecte }) => {
  return (
    <AdminShell adresse={adresseConnectee} prenom={prenomConnecte}>
      <AdminListPage
        entete={
          <PageHeader
            /* Choix d'Alex : pas de compte sans vente ; PASS-11 : ni en cas d'échec de lecture. */
            subtitle={
              chargementEchoue || ventes.length === 0
                ? null
                : ventes.length === 1
                  ? "1 pass sold"
                  : `${ventes.length} passes sold`
            }
            title="Sales"
          />
        }
      >
        {chargementEchoue ? (
          <TableCard>
            <EmptyState icon={<CircleAlert size={24} />} title="Couldn't load sales. Reload the page." />
          </TableCard>
        ) : (
          <TableCard>
            <SaleTableHeaderRow />
            {ventes.length === 0 ? (
              <EmptyState icon={<Receipt size={24} />} title="No sales yet" />
            ) : (
              ventes.map((vente) => <SaleRow key={vente.id} vente={vente} />)
            )}
          </TableCard>
        )}
      </AdminListPage>
    </AdminShell>
  );
};

/* Figma `SaleTableHeaderRow` (288:864). « ICT » parce que les horodatages sont rendus à l'heure
   du Cambodge (voir `lib/dates`). */
const SaleTableHeaderRow: FC = () => {
  return (
    <TableCardHeader>
      <TableCell width={LARGEUR_COLONNE_SALES.code}>Code</TableCell>
      <TableCell>Pass</TableCell>
      <TableCell width={LARGEUR_COLONNE_SALES.bought}>Bought (ICT)</TableCell>
      <TableCell width={LARGEUR_COLONNE_SALES.validUntil}>Valid until</TableCell>
      <TableCell width={LARGEUR_COLONNE_SALES.status}>Status</TableCell>
      <TableCell width={LARGEUR_COLONNE_SALES.used}>Used (ICT)</TableCell>
    </TableCardHeader>
  );
};
