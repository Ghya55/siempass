"use client";

import Link from "next/link";
import type { FC, MouseEventHandler } from "react";
import { ArrowLeft } from "lucide-react";
import styles from "./mobile-header.module.css";

/* Le bouton de retour de kind=inner : un lien, que l'écran peut retenir (LEAD-19). */
export type MobileHeaderBack = {
  readonly href: string;
  /* Nom accessible : le bouton n'a pas de libellé visible. */
  readonly label: string;
  /* Appelé à l'appui, avant la navigation : `preventDefault()` la retient. */
  readonly onClick?: MouseEventHandler<HTMLAnchorElement>;
};

export type MobileHeaderProps =
  | { kind: "list"; title: string }
  | {
      kind: "inner";
      /* LEAD-30 : « New lead », « Edit lead », « Lead » ; jamais le nom d'un lead. */
      title: string;
      back: MobileHeaderBack;
    };

/* Figma `MobileHeader` (463:714) : en-tête des écrans mobiles du back-office. kind=list : grand
   titre de la liste. kind=inner : bouton rond de retour (cible de 44 px), titre centré avec
   points de suspension, même hauteur. */
export const MobileHeader: FC<MobileHeaderProps> = (props) => {
  if (props.kind === "list") {
    return (
      <header className={styles.list}>
        <h1 className={styles.listTitle}>{props.title}</h1>
      </header>
    );
  }

  const { back } = props;

  return (
    <header className={styles.inner}>
      {/* `back` (503:2976) : la cible de 44 px ; dedans, l'`IconButton` de 36 px (503:2977). */}
      <Link
        aria-label={back.label}
        className={styles.back}
        href={back.href}
        {...(back.onClick === undefined ? {} : { onClick: back.onClick })}
      >
        <span className={styles.backButton}>
          <ArrowLeft aria-hidden="true" size={16} />
        </span>
      </Link>
      <h1 className={styles.innerTitle}>{props.title}</h1>
      <span aria-hidden="true" className={styles.trailingSpacer} />
    </header>
  );
};
