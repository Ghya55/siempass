"use client";

import { useEffect, useState, type FC } from "react";
import { Button, type TailleBouton } from "@/app/components/button";

const DELAI_DE_CONFIRMATION_MS = 4000;

export type DeleteButtonProps = {
  /* « sm » dans une ligne du tableau (337:7101), « md » dans le pied de la fiche (336:724). */
  size: TailleBouton;
  disabled: boolean;
  onDelete: () => void;
};

/* ART-8 : « Delete » en deux clics. Le premier arme le bouton (« Confirm delete »), le second
   supprime ; sans second clic, le bouton se désarme seul. C'est le `Button` secondaire du Figma
   (350:2090, 350:2382), avec ce comportement en plus. */
export const DeleteButton: FC<DeleteButtonProps> = ({ size, disabled, onDelete }) => {
  const [arme, setArme] = useState(false);

  useEffect(() => {
    if (!arme) {
      return undefined;
    }

    const minuterie = setTimeout(() => {
      setArme(false);
    }, DELAI_DE_CONFIRMATION_MS);

    return () => {
      clearTimeout(minuterie);
    };
  }, [arme]);

  return (
    <Button
      disabled={disabled}
      label={arme ? "Confirm delete" : "Delete"}
      onClick={() => {
        if (!arme) {
          setArme(true);
          return;
        }

        setArme(false);
        onDelete();
      }}
      size={size}
      tone="secondary"
    />
  );
};
