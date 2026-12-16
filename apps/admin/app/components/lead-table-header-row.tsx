import type { FC } from "react";
import { TableCardHeader, TableCell } from "./table-card";

/* Largeurs des colonnes du tableau Leads (464:721, 464:791), partagées par l'en-tête et les
   lignes. « Name » prend la place restante. */
export const LARGEUR_COLONNE_LEADS = {
  type: 88,
  visibility: 110,
  addedBy: 88,
  added: 64,
} as const;

/* Figma `LeadTableHeaderRow` (464:721) : les colonnes du tableau Leads (bloc 5). */
export const LeadTableHeaderRow: FC = () => {
  return (
    <TableCardHeader>
      <TableCell>Name</TableCell>
      <TableCell width={LARGEUR_COLONNE_LEADS.type}>Type</TableCell>
      <TableCell width={LARGEUR_COLONNE_LEADS.visibility}>Visibility</TableCell>
      <TableCell width={LARGEUR_COLONNE_LEADS.addedBy}>Added by</TableCell>
      <TableCell width={LARGEUR_COLONNE_LEADS.added}>Added</TableCell>
    </TableCardHeader>
  );
};
