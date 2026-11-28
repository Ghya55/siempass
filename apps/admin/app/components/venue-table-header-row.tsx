import type { FC } from "react";
import { TableCardHeader, TableCell } from "./table-card";

/* Largeurs des colonnes du tableau Venues (288:683, 289:940), partagées par l'en-tête et les
   lignes. « Venue » et « Partner » se partagent la place restante : « Partner » ne dépasse pas
   ses 280 px du tableau entier (340:5115), et les deux cèdent à parts égales quand la fiche est
   ouverte (340:5440), pour qu'aucun nom ne soit réduit à quelques lettres. */
export const LARGEUR_COLONNE_VENUES = {
  partnerMax: 280,
  category: 160,
  status: 120,
} as const;

/* Figma `VenueTableHeaderRow` (288:683). */
export const VenueTableHeaderRow: FC = () => {
  return (
    <TableCardHeader>
      <TableCell>Venue</TableCell>
      <TableCell maxWidth={LARGEUR_COLONNE_VENUES.partnerMax}>Partner</TableCell>
      <TableCell width={LARGEUR_COLONNE_VENUES.category}>Category</TableCell>
      <TableCell width={LARGEUR_COLONNE_VENUES.status}>Status</TableCell>
    </TableCardHeader>
  );
};
