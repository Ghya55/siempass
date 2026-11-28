import type { FC } from "react";
import { StatusPill, type StatusPillProps } from "@/app/components/status-pill";
import { TableCardRow, TableCell } from "@/app/components/table-card";
import { formatJour, formatInstantVente } from "@/app/lib/dates";
import { codeAbrege, type StatutVente, type VenteAffichee } from "./vente";

/* Largeurs des colonnes du tableau Sales (288:864, 289:1107), partagées par l'en-tête
   (`sales-screen.tsx`) et les lignes. La colonne « Pass » n'en a pas : elle prend la place
   restante. */
export const LARGEUR_COLONNE_SALES = {
  code: 150,
  bought: 200,
  validUntil: 150,
  status: 110,
  used: 200,
} as const;

/* « Valid » en succès, « Used » en neutre (PASS-4 ; 311:1737). */
const PASTILLE_DU_STATUT: Record<StatutVente, StatusPillProps> = {
  valide: { tone: "success", label: "Valid" },
  utilise: { tone: "neutral", label: "Used" },
};

export type SaleRowProps = {
  vente: VenteAffichee;
};

/* Figma `SaleRow` (289:1107) : une ligne du tableau des ventes. Lecture seule : le clic ne fait
   rien (PASS-3). */
export const SaleRow: FC<SaleRowProps> = ({ vente }) => {
  const pastille = PASTILLE_DU_STATUT[vente.statut];

  return (
    <TableCardRow>
      {/* Le code complet reste lisible au survol et à la recherche dans la page : c'est lui que
          le porteur lit sous son QR. */}
      <TableCell title={vente.code} tone="strong" width={LARGEUR_COLONNE_SALES.code}>
        {codeAbrege(vente.code)}
      </TableCell>
      {/* PASS-21 : « — » pour une vente sans pass du catalogue. */}
      <TableCell>{vente.nomDuPass ?? "—"}</TableCell>
      <TableCell width={LARGEUR_COLONNE_SALES.bought}>{formatInstantVente(vente.created_at)}</TableCell>
      <TableCell width={LARGEUR_COLONNE_SALES.validUntil}>{formatJour(vente.valide_jusqu_au)}</TableCell>
      <TableCell width={LARGEUR_COLONNE_SALES.status}>
        <StatusPill label={pastille.label} tone={pastille.tone} />
      </TableCell>
      {vente.utilise_le === null ? (
        <TableCell width={LARGEUR_COLONNE_SALES.used}>—</TableCell>
      ) : (
        /* PASS-12 : un lieu supprimé laisse `utilise_par` à null (on delete set null) : la
           validation a bien eu lieu, mais on ne sait plus où. */
        <TableCell secondLine={vente.lieuValidation ?? "Unknown venue"} width={LARGEUR_COLONNE_SALES.used}>
          {formatInstantVente(vente.utilise_le)}
        </TableCell>
      )}
    </TableCardRow>
  );
};
