"use client";

import type { FC } from "react";
import type { EtatPartenaire } from "@siempass/db";
import { PASTILLE_DE_L_ETAT } from "@/app/lib/etat";
import { StatusPill } from "./status-pill";
import { TableCardRow, TableCell } from "./table-card";
import { LARGEUR_COLONNE_VENUES } from "./venue-table-header-row";

export type VenueRowProps = {
  id: string;
  venueName: string;
  partnerName: string;
  /* Libellé de la catégorie ; « — » pour un lieu repris sans catégorie (description Figma). */
  category: string;
  state: EtatPartenaire;
  selected: boolean;
  onSelect: (id: string) => void;
};

/* Figma `VenueRow` (289:940) : nom, partenaire, catégorie, pastille Draft / Live. Le clic ouvre
   la fiche du lieu en panneau (VEN-37) ; selected=true quand le panneau est ouvert sur la ligne. */
export const VenueRow: FC<VenueRowProps> = ({
  id,
  venueName,
  partnerName,
  category,
  state,
  selected,
  onSelect,
}) => {
  const pastille = PASTILLE_DE_L_ETAT[state];

  return (
    <TableCardRow
      onClick={() => {
        onSelect(id);
      }}
      selected={selected}
    >
      <TableCell tone="strong">{venueName}</TableCell>
      <TableCell maxWidth={LARGEUR_COLONNE_VENUES.partnerMax}>{partnerName}</TableCell>
      <TableCell tone="muted" width={LARGEUR_COLONNE_VENUES.category}>
        {category}
      </TableCell>
      <TableCell width={LARGEUR_COLONNE_VENUES.status}>
        <StatusPill label={pastille.label} tone={pastille.tone} />
      </TableCell>
    </TableCardRow>
  );
};
