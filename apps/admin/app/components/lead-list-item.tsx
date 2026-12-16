"use client";

import Link from "next/link";
import type { FC, MouseEventHandler } from "react";
import { Lock } from "lucide-react";
import styles from "./lead-list-item.module.css";

export type LeadListItemProps = {
  /* LEAD-29 : privé = cadenas (donc à moi) ; partagé = initiale de l'auteur, le mien compris. */
  visibility: "private" | "shared";
  /* L'initiale du prénom de l'auteur ; lue seulement si visibility=shared. */
  initial: string;
  name: string;
  /* Le libellé du type (« Venue »). */
  type: string;
  href: string;
  /* Appelé à l'appui, avant la navigation (annonce à la coque). */
  onClick: MouseEventHandler<HTMLAnchorElement>;
};

/* Figma `LeadListItem` (503:3073) : une ligne de la liste mobile. Rond de 40 px toujours
   présent, nom sur toute la ligne avec points de suspension, type dessous, rien à droite. Un
   toucher ouvre le lead. */
export const LeadListItem: FC<LeadListItemProps> = ({ visibility, initial, name, type, href, onClick }) => {
  const estPartage = visibility === "shared";

  return (
    <Link className={styles.leadListItem} href={href} onClick={onClick}>
      <span className={estPartage ? styles.avatarShared : styles.avatarPrivate}>
        {estPartage ? initial : <Lock aria-hidden="true" size={18} />}
        {/* Le rond dit la visibilité à l'œil ; le lecteur d'écran la reçoit en mots. */}
        <span className={styles.horsEcran}>{estPartage ? "Shared" : "Private"}</span>
      </span>
      <span className={styles.body}>
        <span className={styles.name}>{name}</span>
        <span className={styles.type}>{type}</span>
      </span>
    </Link>
  );
};
