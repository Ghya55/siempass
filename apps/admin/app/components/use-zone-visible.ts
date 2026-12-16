"use client";

import { useEffect, type RefObject } from "react";

/**
 * Bloc 3 de specs/leads.md : « Save » reste visible clavier ouvert. Le clavier d'un téléphone ne
 * réduit pas la page, il en recouvre le bas (Safari sur iPhone, et Chrome sur Android par
 * défaut) ; seule la zone visible (`visualViewport`) rétrécit. L'écran mobile suit donc cette
 * zone : sa hauteur et son décalage sont posés en variables CSS, que la feuille de l'écran lit
 * sous le point de rupture. Sans `visualViewport` (très vieux navigateur), l'écran garde 100dvh.
 */
export function useZoneVisible(ecran: RefObject<HTMLElement | null>): void {
  useEffect(() => {
    const zone = window.visualViewport;
    const element = ecran.current;
    if (zone === null || element === null) {
      return;
    }
    const suivre = (): void => {
      element.style.setProperty("--hauteur-visible", `${zone.height}px`);
      element.style.setProperty("--decalage-visible", `${zone.offsetTop}px`);
    };
    suivre();
    zone.addEventListener("resize", suivre);
    zone.addEventListener("scroll", suivre);

    return () => {
      zone.removeEventListener("resize", suivre);
      zone.removeEventListener("scroll", suivre);
    };
  }, [ecran]);
}
