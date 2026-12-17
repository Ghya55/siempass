"use client";

import type { FC, MouseEventHandler, ReactNode } from "react";
import styles from "./button.module.css";

/* « danger » : la confirmation d'une action définitive (« Delete »). */
export type ToneBouton = "primary" | "secondary" | "danger";

/* « md » : 36 px, les actions d'une page. « sm » : 30 px, l'action d'une ligne de tableau.
   « lg » : 48 px, l'action d'une barre ou d'une sheet mobile (`MobileActionBar`, `BottomSheet`). */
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
  /* L'identifiant du formulaire qu'envoie un bouton de type submit posé hors de ce formulaire
     (le « Save » du pied d'une `BottomSheet`). Attribut HTML, pas une propriété du Figma. */
  form?: string;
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
  form,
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
    <button className={classes.join(" ")} disabled={disabled} form={form} onClick={onClick} type={type}>
      {icon}
      {label}
    </button>
  );
};
