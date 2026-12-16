"use client";

import type { FC, MouseEventHandler, ReactNode } from "react";
import styles from "./button.module.css";

/* « danger » : la confirmation d'une action définitive (« Delete »).
   FIGMA-MANQUANT: `Button` (284:482) n'a pas de variante tone=danger ; ton posé à la demande de
   Ghya (16/12) avec les variables `status/danger` existantes, à dessiner dans le composant. */
export type ToneBouton = "primary" | "secondary" | "danger";

/* « md » : 36 px, les actions d'une page. « sm » : 30 px, l'action d'une ligne de tableau.
   « lg » : 48 px, l'action d'une barre mobile (`MobileActionBar`, 463:727).
   FIGMA-MANQUANT: `Button` (284:482) n'a pas de variante size=lg. Ses mesures sont relevées sur
   l'instance de `MobileActionBar`, la seule qui les dessine (« Button is 48 px high here, above
   size=md ») : 48 px, marges du md, texte de 14 px. Attend Alex pour en faire une variante. */
export type TailleBouton = "lg" | "md" | "sm";

export type ButtonProps = {
  label: string;
  tone: ToneBouton;
  size?: TailleBouton;
  /* Instance swap `icon` du Figma : une icône Lucide de 16 px à gauche du libellé. Sa présence
     vaut `hasIcon=true`. */
  icon?: ReactNode;
  /* Absent sur un bouton de type submit : c'est le formulaire qui reçoit l'envoi. */
  onClick?: MouseEventHandler<HTMLButtonElement>;
  disabled?: boolean;
  type?: "button" | "submit";
  /* Le bouton mène à une adresse hors du back-office (« Open in Google Maps », LEAD-3) : rendu en
     lien, ouvert à côté. Même apparence ; `onClick`, `disabled` et `type` ne s'y appliquent pas. */
  href?: string;
};

const CLASSE_TON: Record<ToneBouton, string | undefined> = {
  primary: styles.primary,
  secondary: styles.secondary,
  danger: styles.danger,
};

const CLASSE_TAILLE: Record<TailleBouton, string | undefined> = {
  lg: styles.lg,
  md: styles.md,
  sm: styles.sm,
};

/* Figma `Button` (284:482) : bouton en pilule du back-office, principal en dégradé, secondaire en
   surface. La propriété `state` du Figma (default, hover, pressed, focus, disabled) n'est pas une
   prop : ce sont les états du bouton natif, portés par le CSS. */
export const Button: FC<ButtonProps> = ({
  label,
  tone,
  size = "md",
  icon,
  onClick,
  disabled = false,
  type = "button",
  href,
}) => {
  const classes = [styles.button, CLASSE_TON[tone], CLASSE_TAILLE[size], icon === undefined ? "" : styles.avecIcone];

  if (href !== undefined) {
    return (
      <a className={classes.join(" ")} href={href} rel="noopener noreferrer" target="_blank">
        {icon}
        {label}
      </a>
    );
  }

  return (
    <button className={classes.join(" ")} disabled={disabled} onClick={onClick} type={type}>
      {icon}
      {label}
    </button>
  );
};
