"use client";

import type { FC, MouseEventHandler, ReactNode } from "react";
import styles from "./button.module.css";

export type ToneBouton = "primary" | "secondary";

/* « md » : 36 px, les actions d'une page (263:124, 267:307). « sm » : 30 px, l'action d'une ligne
   de tableau (263:149). */
export type TailleBouton = "md" | "sm";

export type ButtonProps = {
  label: string;
  tone: ToneBouton;
  size?: TailleBouton;
  /* Icône Lucide de 16 px à gauche du libellé (« Add partner », 263:125). */
  icon?: ReactNode;
  /* Absent sur un bouton de type submit : c'est le formulaire qui reçoit l'envoi. */
  onClick?: MouseEventHandler<HTMLButtonElement>;
  disabled?: boolean;
  type?: "button" | "submit";
};

const CLASSE_TON: Record<ToneBouton, string | undefined> = {
  primary: styles.primary,
  secondary: styles.secondary,
};

const CLASSE_TAILLE: Record<TailleBouton, string | undefined> = {
  md: styles.md,
  sm: styles.sm,
};

/* Bouton en pilule du back-office (Figma « BO v3 ») : principal en dégradé, secondaire en surface. */
export const Button: FC<ButtonProps> = ({
  label,
  tone,
  size = "md",
  icon,
  onClick,
  disabled = false,
  type = "button",
}) => {
  const classes = [styles.button, CLASSE_TON[tone], CLASSE_TAILLE[size], icon === undefined ? "" : styles.avecIcone];

  return (
    <button className={classes.join(" ")} disabled={disabled} onClick={onClick} type={type}>
      {icon}
      {label}
    </button>
  );
};
