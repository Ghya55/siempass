"use client";

import Link from "next/link";
import type { FC, MouseEventHandler, ReactNode } from "react";
import styles from "./nav-item.module.css";

type NavItemCommun = {
  label: string;
  /* Instance swap `icon` du Figma : une icône Lucide de 18 px. */
  icon: ReactNode;
};

/* Une entrée qui mène à un écran. */
type NavItemLien = NavItemCommun & {
  href: string;
  /* state=active du Figma : l'entrée de la page courante. state=hover est porté par le CSS. */
  active: boolean;
  /* Le menu peut retenir la navigation (modifications non enregistrées, VEN-26). */
  onClick: MouseEventHandler<HTMLAnchorElement>;
};

/* Une entrée qui agit sans mener nulle part (« Sign out », 336:948) : jamais active. */
type NavItemAction = NavItemCommun & {
  href?: undefined;
  onClick: () => void;
  disabled: boolean;
};

export type NavItemProps = NavItemLien | NavItemAction;

/* Figma `NavItem` (284:624) : une entrée du menu latéral. */
export const NavItem: FC<NavItemProps> = (props) => {
  if (props.href === undefined) {
    return (
      <button className={styles.navItem} disabled={props.disabled} onClick={props.onClick} type="button">
        {props.icon}
        {props.label}
      </button>
    );
  }

  return (
    <Link
      aria-current={props.active ? "page" : undefined}
      className={props.active ? styles.navItemActive : styles.navItem}
      href={props.href}
      onClick={props.onClick}
    >
      {props.icon}
      {props.label}
    </Link>
  );
};
