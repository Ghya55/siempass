"use client";

import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  type FC,
  type KeyboardEvent,
  type ReactNode,
  type RefObject,
  type SyntheticEvent,
} from "react";
import { X } from "lucide-react";
import { IconButton } from "./icon-button";
import { useZoneVisible } from "./use-zone-visible";
import styles from "./bottom-sheet.module.css";

export type BottomSheetProps = {
  /** La sheet monte du bas (`true`) ou redescend (`false`). */
  isOpen: boolean;
  /** Titre centré de l'en-tête (« New lead », « Lead », « Edit lead »). */
  title: string;
  /** Slot `actions` du pied : un ou des `Button` size=lg. */
  actions?: ReactNode;
  /** Le pied est affiché. */
  hasFooter?: boolean;
  /** La croix de l'en-tête, seul moyen de fermer (Échap au clavier vaut la croix). */
  onClose: () => void;
  /** Nom accessible de la croix, qui n'a pas de libellé visible. */
  closeLabel: string;
  /** La sheet a fini de redescendre : son contenu peut disparaître. */
  onExited?: () => void;
  /** Slot `body` : le contenu, seule zone qui défile. */
  children: ReactNode;
};

/* La sortie, plus courte que l'entrée (300 ms). */
const DUREE_DE_SORTIE_MS = 200;

/**
 * Figma `BottomSheet` (521:2988) : feuille plein écran du back-office mobile. Elle monte du bas et
 * couvre l'écran, coins hauts arrondis ; l'écran d'origine se devine au-dessus, en retrait
 * (`mobile-screen.module.css`). Ni poignée ni fermeture en glissant : la croix seulement (LEAD-30).
 * La propriété `keyboard` du Figma n'est pas une prop : la sheet suit la zone visible du
 * téléphone, et clavier ouvert, le pied colle au clavier (`useZoneVisible`).
 *
 * Un `<dialog>` natif ouvert en modale : le focus reste dedans, le reste de la page est inerte et
 * ne défile pas derrière. Les boîtes ouvertes par-dessus (« Discard changes? », photo agrandie)
 * sont d'autres `<dialog>` modales, empilées au-dessus.
 */
export const BottomSheet: FC<BottomSheetProps> = ({
  isOpen,
  title,
  actions,
  hasFooter = true,
  onClose,
  closeLabel,
  onExited,
  children,
}) => {
  const feuille = useRef<HTMLDialogElement | null>(null);
  const idDuTitre = useId();
  useZoneVisible(feuille);
  useOuvertureDeLaFeuille(feuille, isOpen, onExited);

  /* Échap, ou le retour d'Android quand le navigateur le confie à la boîte : la croix. */
  const annuler = (evenement: SyntheticEvent<HTMLDialogElement>): void => {
    if (evenement.target !== evenement.currentTarget) {
      return;
    }
    evenement.preventDefault();
    onClose();
  };

  /* Échap est intercepté avant que le navigateur ne ferme la boîte de lui-même (il le fait à la
     deuxième demande sans geste entre les deux) ; une boîte ouverte par-dessus garde le sien. */
  const surTouche = (evenement: KeyboardEvent<HTMLDialogElement>): void => {
    if (evenement.key !== "Escape" || !estDansLaFeuille(evenement.target, evenement.currentTarget)) {
      return;
    }
    evenement.preventDefault();
    onClose();
  };

  /* Fermée par le navigateur malgré tout, sans que l'écran l'ait demandé : elle se rouvre et la
     demande passe par la croix, qui décide. */
  const surFermeture = (evenement: SyntheticEvent<HTMLDialogElement>): void => {
    const element = evenement.currentTarget;
    if (evenement.target !== element || !isOpen || element.open) {
      return;
    }
    element.showModal();
    onClose();
  };

  return (
    <dialog
      aria-labelledby={idDuTitre}
      className={styles.bottomSheet}
      data-bottom-sheet=""
      onCancel={annuler}
      onClose={surFermeture}
      onKeyDown={surTouche}
      ref={feuille}
    >
      <header className={styles.header}>
        {/* `close` (521:2976) : la cible de 44 px ; dedans, l'`IconButton` de 36 px (521:2977). */}
        <span className={styles.close}>
          <IconButton icon={<X aria-hidden="true" size={16} />} label={closeLabel} onClick={onClose} />
        </span>
        <h2 className={styles.title} id={idDuTitre}>
          {title}
        </h2>
        <span aria-hidden="true" className={styles.trailingSpacer} />
      </header>
      <div className={styles.body}>{children}</div>
      {hasFooter && (
        <div className={styles.footer}>
          <div className={styles.actions}>{actions}</div>
        </div>
      )}
    </dialog>
  );
};

/**
 * Ouvre la boîte en modale (avant l'affichage : pas d'image sans elle), ou la fait redescendre
 * puis la ferme. Sans animation (`prefers-reduced-motion`), elle se ferme tout de suite.
 */
function useOuvertureDeLaFeuille(
  feuille: RefObject<HTMLDialogElement | null>,
  isOpen: boolean,
  onExited: (() => void) | undefined,
): void {
  const surSortie = useRef(onExited);

  useEffect(() => {
    surSortie.current = onExited;
  }, [onExited]);

  useLayoutEffect(() => {
    const element = feuille.current;
    if (element === null) {
      return;
    }
    if (isOpen) {
      element.removeAttribute("data-sortie");
      if (!element.open) {
        element.showModal();
      }
      return;
    }
    if (!element.open) {
      return;
    }
    let finie = false;
    const finir = (): void => {
      if (finie) {
        return;
      }
      finie = true;
      element.removeAttribute("data-sortie");
      element.close();
      surSortie.current?.();
    };
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      finir();
      return;
    }
    const finDAnimation = (evenement: AnimationEvent): void => {
      if (evenement.target === element) {
        finir();
      }
    };
    element.setAttribute("data-sortie", "");
    element.addEventListener("animationend", finDAnimation);
    /* Au cas où l'animation ne se terminerait pas (onglet en arrière-plan). */
    const secours = window.setTimeout(finir, DUREE_DE_SORTIE_MS + 100);

    return () => {
      element.removeEventListener("animationend", finDAnimation);
      window.clearTimeout(secours);
    };
  }, [feuille, isOpen]);
}

function estDansLaFeuille(cible: EventTarget, feuille: HTMLDialogElement): boolean {
  return cible instanceof Element && cible.closest("dialog") === feuille;
}
