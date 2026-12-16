"use client";

import type { FC } from "react";
import { TableCardRow, TableCell } from "./table-card";
import { LARGEUR_COLONNE_LEADS } from "./lead-table-header-row";
import { VisibilityBadge } from "./visibility-badge";

export type LeadRowProps = {
  id: string;
  name: string;
  /* Libellé du type (« Venue »). Toujours rempli (LEAD-2). */
  type: string;
  visibility: "private" | "shared";
  /* Prénom de l'auteur, à défaut son e-mail (LEAD-9). */
  addedBy: string;
  /* « 15 Dec ». */
  added: string;
  selected: boolean;
  onSelect: (id: string) => void;
};

/* Figma `LeadRow` (464:791) : un lead du tableau du bureau (bloc 5). Le clic ouvre sa fiche en
   panneau ; selected=true quand le panneau est ouvert sur la ligne. */
export const LeadRow: FC<LeadRowProps> = ({ id, name, type, visibility, addedBy, added, selected, onSelect }) => {
  return (
    <TableCardRow
      onClick={() => {
        onSelect(id);
      }}
      selected={selected}
    >
      <TableCell tone="strong">{name}</TableCell>
      <TableCell width={LARGEUR_COLONNE_LEADS.type}>{type}</TableCell>
      <TableCell width={LARGEUR_COLONNE_LEADS.visibility}>
        <VisibilityBadge label={visibility === "shared" ? "Shared" : "Private"} visibility={visibility} />
      </TableCell>
      <TableCell width={LARGEUR_COLONNE_LEADS.addedBy}>{addedBy}</TableCell>
      {/* Figma : 14 px en `text/muted` ; le ton « muted » des cellules est à 13 px (écart de 1 px,
          signalé dans la PR). */}
      <TableCell tone="muted" width={LARGEUR_COLONNE_LEADS.added}>
        {added}
      </TableCell>
    </TableCardRow>
  );
};
