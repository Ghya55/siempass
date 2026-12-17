"use client";

import { useEffect, type RefObject } from "react";

/* Au-delà de cet écart entre la fenêtre et la zone visible, c'est le clavier qui la réduit (une
   barre d'outils du navigateur qui se replie ne retire que quelques dizaines de pixels). */
const HAUTEUR_MINIMALE_DU_CLAVIER_PX = 150;

/**
 * Bloc 3 de specs/leads.md : « Save » reste visible clavier ouvert. Le clavier d'un téléphone ne
 * réduit pas la page, il en recouvre le bas (Safari sur iPhone, et Chrome sur Android par
 * défaut) ; seule la zone visible (`visualViewport`) rétrécit. L'élément suit donc cette zone :
 * sa hauteur et son décalage sont posés en variables CSS (`--hauteur-visible`,
 * `--decalage-visible`), que sa feuille de style lit, et `data-keyboard` dit si le clavier est
 * ouvert (« open ») ou non (« closed »), comme la propriété `keyboard` du Figma. Sans
 * `visualViewport` (très vieux navigateur), rien n'est posé : l'élément garde sa hauteur par défaut.
 */
export function useZoneVisible(element: RefObject<HTMLElement | null>): void {
  useEffect(() => {
    const zone = window.visualViewport;
    const suivi = element.current;
    if (zone === null || suivi === null) {
      return;
    }
    const suivre = (): void => {
      suivi.style.setProperty("--hauteur-visible", `${zone.height}px`);
      suivi.style.setProperty("--decalage-visible", `${zone.offsetTop}px`);
      const clavierOuvert = window.innerHeight - zone.height > HAUTEUR_MINIMALE_DU_CLAVIER_PX;
      suivi.setAttribute("data-keyboard", clavierOuvert ? "open" : "closed");
    };
    suivre();
    zone.addEventListener("resize", suivre);
    zone.addEventListener("scroll", suivre);

    return () => {
      zone.removeEventListener("resize", suivre);
      zone.removeEventListener("scroll", suivre);
    };
  }, [element]);
}
