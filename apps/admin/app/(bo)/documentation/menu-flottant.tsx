"use client";

import { useEffect, useRef, type FC, type ReactNode } from "react";
import styles from "./menu-flottant.module.css";

export type MenuFlottantProps = {
  readonly libelle: string;
  readonly onFermer: () => void;
  readonly children: ReactNode;
};

/**
 * Menu posé sous le bouton qui l'ouvre (« + » et « ⋯ » de l'arbre, DOC-2 du bloc 2). Se ferme
 * par Échap ou par un clic ailleurs.
 *
 * FIGMA-MANQUANT: menu non dessiné (pas de Figma, décision du 28/11) ; habillage de la coque.
 */
export const MenuFlottant: FC<MenuFlottantProps> = ({ libelle, onFermer, children }) => {
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const cliquerAilleurs = (evenement: PointerEvent): void => {
      const menu = menuRef.current;
      if (menu !== null && evenement.target instanceof Node && !menu.contains(evenement.target)) {
        onFermer();
      }
    };
    const echap = (evenement: KeyboardEvent): void => {
      if (evenement.key === "Escape") {
        onFermer();
      }
    };

    document.addEventListener("pointerdown", cliquerAilleurs);
    document.addEventListener("keydown", echap);
    return () => {
      document.removeEventListener("pointerdown", cliquerAilleurs);
      document.removeEventListener("keydown", echap);
    };
  }, [onFermer]);

  return (
    <div aria-label={libelle} className={styles.menu} ref={menuRef} role="menu">
      {children}
    </div>
  );
};

export type ElementDeMenuProps = {
  readonly libelle: string;
  readonly onChoisir: () => void;
  readonly icone?: ReactNode;
  /** Retrait, pour la liste des dossiers de « Move to ». */
  readonly retrait?: number;
};

export const ElementDeMenu: FC<ElementDeMenuProps> = ({ libelle, onChoisir, icone, retrait = 0 }) => {
  return (
    <button
      className={styles.element}
      onClick={onChoisir}
      role="menuitem"
      style={{ paddingInlineStart: `calc(var(--space-sm) + ${retrait} * var(--space-sm))` }}
      type="button"
    >
      {icone}
      <span className={styles.libelle}>{libelle}</span>
    </button>
  );
};
