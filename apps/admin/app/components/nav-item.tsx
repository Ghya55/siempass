"use client";

import Link from "next/link";
import type { FC, MouseEventHandler, ReactNode } from "react";
import styles from "./nav-item.module.css";

export type NavItemProps = {
  label: string;
  /* Instance swap `icon` du Figma : une icône Lucide de 18 px. */
  icon: ReactNode;
  href: string;
  /* state=active du Figma : l'entrée de la page courante. state=hover est porté par le CSS. */
  active: boolean;
  /* Le menu peut retenir la navigation (modifications non enregistrées, VEN-26). */
  onClick: MouseEventHandler<HTMLAnchorElement>;
};

/* Figma `NavItem` (284:624) : une entrée du menu latéral. */
export const NavItem: FC<NavItemProps> = ({ label, icon, href, active, onClick }) => {
  return (
    <Link
      aria-current={active ? "page" : undefined}
      className={active ? styles.navItemActive : styles.navItem}
      href={href}
      onClick={onClick}
    >
      {icon}
      {label}
    </Link>
  );
};
