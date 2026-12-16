"use client";

import type { FC, MouseEventHandler, ReactNode } from "react";
import { Button } from "./button";
import styles from "./mobile-action-bar.module.css";

export type MobileActionBarProps = {
  /* Le `Button` exposé du Figma : libellé, icône, état. */
  label: string;
  icon?: ReactNode;
  onClick?: MouseEventHandler<HTMLButtonElement>;
  disabled?: boolean;
  type?: "button" | "submit";
};

/* Figma `MobileActionBar` (463:727) : l'action principale d'un écran mobile, collée en bas, à
   portée du pouce. La propriété `keyboard` du Figma n'est pas une prop : clavier ouvert, l'écran
   suit la zone visible (`MobileScreen`) et la barre reste au-dessus du clavier ; la marge du bas
   n'est plus que celle de la barre (12 px), la zone de sécurité de l'écran étant sous le clavier. */
export const MobileActionBar: FC<MobileActionBarProps> = ({ label, icon, onClick, disabled = false, type = "button" }) => {
  return (
    <div className={styles.mobileActionBar}>
      <Button
        disabled={disabled}
        label={label}
        size="lg"
        tone="primary"
        type={type}
        {...(icon === undefined ? {} : { icon })}
        {...(onClick === undefined ? {} : { onClick })}
      />
    </div>
  );
};
