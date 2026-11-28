"use client";

import Link from "next/link";
import type { FC } from "react";
import { formatJourCourtInstant } from "@/app/lib/dates";
import { initialesDuContact, nomDuContact, type Partenaire } from "@/app/(bo)/partners/partenaire";
import { Button } from "./button";
import { StatusPill } from "./status-pill";
import { TableCardRow } from "./table-card";
import styles from "./partner-row.module.css";

export type PartnerRowProps = {
  partenaire: Partenaire;
  /* Nombre de lieux du partenaire (colonne « Venues », VEN-15, PART-13). */
  venueCount: number;
  /* La page Venues filtrée sur ce partenaire. */
  venuesHref: string;
  selected: boolean;
  onSelect: (id: string) => void;
  /* « Invite » de la ligne : même écriture que le bouton du panneau. */
  onInvite: (id: string) => void;
  /* Une écriture est en cours : « Invite » attend. */
  enCours: boolean;
};

/* Ligne du tableau des partenaires (Figma `PartnerRow`, 263:136).
   Trois cibles dans la ligne : le contact ouvre le panneau, le nombre ouvre Venues filtrée,
   « Invite » envoie le lien d'accès. Un lien ne peut pas vivre dans un bouton : la ligne est un
   conteneur, chaque cible est un élément cliquable à part. */
export const PartnerRow: FC<PartnerRowProps> = ({
  partenaire,
  venueCount,
  venuesHref,
  selected,
  onSelect,
  onInvite,
  enCours,
}) => {
  const envoyeLe = partenaire.invitation_envoyee_le;

  return (
    <TableCardRow selected={selected}>
      <button
        aria-pressed={selected}
        className={styles.contact}
        onClick={() => {
          onSelect(partenaire.id);
        }}
        type="button"
      >
        <span aria-hidden="true" className={styles.initials}>
          {initialesDuContact(partenaire)}
        </span>
        <span className={styles.identite}>
          <span className={styles.name}>{nomDuContact(partenaire)}</span>
          <span className={styles.phone}>{partenaire.contact_telephone}</span>
        </span>
      </button>
      <span className={styles.venues}>
        {/* Grisé à 0 (263:203) ; le lien reste, comme avant. */}
        <Link className={venueCount === 0 ? styles.nombreNul : styles.nombre} href={venuesHref}>
          {venueCount}
        </Link>
      </span>
      <span className={styles.accessLink}>
        {envoyeLe === null ? (
          <StatusPill label="Not sent" tone="neutral" />
        ) : (
          <StatusPill label={`Sent · ${formatJourCourtInstant(envoyeLe)}`} tone="success" />
        )}
      </span>
      <span className={styles.action}>
        <Button
          disabled={enCours}
          label="Invite"
          onClick={() => {
            onInvite(partenaire.id);
          }}
          size="sm"
          tone="secondary"
        />
      </span>
    </TableCardRow>
  );
};
