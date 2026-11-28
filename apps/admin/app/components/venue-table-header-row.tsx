import type { FC } from "react";
import { TableCardHeader, TableCell } from "./table-card";

/* Largeurs des colonnes du tableau Venues (288:683, 289:940), partagées par l'en-tête et les
   lignes. La colonne « Venue » n'en a pas : elle prend la place restante. */
export const LARGEUR_COLONNE_VENUES = {
  partner: 280,
  category: 160,
  status: 120,
} as const;

/* Figma `VenueTableHeaderRow` (288:683). */
export const VenueTableHeaderRow: FC = () => {
  return (
    <TableCardHeader>
      <TableCell>Venue</TableCell>
      <TableCell width={LARGEUR_COLONNE_VENUES.partner}>Partner</TableCell>
      <TableCell width={LARGEUR_COLONNE_VENUES.category}>Category</TableCell>
      <TableCell width={LARGEUR_COLONNE_VENUES.status}>Status</TableCell>
    </TableCardHeader>
  );
};
