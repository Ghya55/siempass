"use client";

import { useSyncExternalStore } from "react";
import { lireArbre } from "./actions";
import { ancetres, type Arbre, type ElementDeLArbre } from "./arbre";

/**
 * L'état de l'arbre dans la barre, partagé par la barre et les écrans de Documentation.
 *
 * Un magasin de module et non un contexte : chaque écran du back-office rend sa propre coque
 * (`AdminShell`), la barre est donc remontée à chaque navigation. Le magasin, lui, vit tant que
 * l'onglet est ouvert : dossiers dépliés et arbre lu survivent au changement d'écran. Il ne
 * contient que l'état de ce navigateur ; rien n'y est partagé entre deux visiteurs.
 */

export type ChargementDeLArbre =
  | { readonly statut: "chargement" }
  | { readonly statut: "erreur" }
  | { readonly statut: "pret"; readonly arbre: Arbre };

export type EtatDeLArbre = {
  readonly chargement: ChargementDeLArbre;
  /** « Documentation » dépliée (DOC-1 du bloc 1). */
  readonly racineDepliee: boolean;
  readonly dossiersDeplies: ReadonlySet<string>;
  /** L'élément dont le nom est en saisie dans l'arbre (DOC-8). */
  readonly enRenommage: ElementDeLArbre | null;
  /** DOC-7 : la page qui vient d'être créée ; son écran place la saisie dans le titre. */
  readonly pageNeuve: string | null;
};

let etat: EtatDeLArbre = {
  chargement: { statut: "chargement" },
  racineDepliee: true,
  dossiersDeplies: new Set(),
  enRenommage: null,
  pageNeuve: null,
};

const abonnes = new Set<() => void>();

function changer(suivant: Partial<EtatDeLArbre>): void {
  etat = { ...etat, ...suivant };
  for (const abonne of abonnes) {
    abonne();
  }
}

function sAbonner(abonne: () => void): () => void {
  abonnes.add(abonne);
  return () => {
    abonnes.delete(abonne);
  };
}

const lireEtat = (): EtatDeLArbre => etat;

/* Le premier rendu serveur ne connaît pas l'arbre : « chargement », comme au premier rendu client. */
const ETAT_SERVEUR = etat;
const lireEtatServeur = (): EtatDeLArbre => ETAT_SERVEUR;

export function useArbre(): EtatDeLArbre {
  return useSyncExternalStore(sAbonner, lireEtat, lireEtatServeur);
}

/* Une lecture à la fois : une demande qui arrive pendant la lecture en relance une après. */
let lectureEnCours: Promise<void> | null = null;
let relire = false;

/** Relit l'arbre (DOC-23 en cas d'échec). Le précédent reste affiché pendant la lecture. */
export function rechargerArbre(): Promise<void> {
  if (lectureEnCours !== null) {
    relire = true;
    return lectureEnCours;
  }

  lectureEnCours = lireArbre()
    .then((resultat) => {
      changer({ chargement: resultat.statut === "ok" ? { statut: "pret", arbre: resultat.valeur } : { statut: "erreur" } });
    })
    .catch((erreur: unknown) => {
      /* L'action n'a pas répondu (réseau, session) : même affichage qu'un refus. */
      console.error("Lecture impossible — arbre de Documentation", erreur);
      changer({ chargement: { statut: "erreur" } });
    })
    .finally(() => {
      lectureEnCours = null;
      if (relire) {
        relire = false;
        void rechargerArbre();
      }
    });

  return lectureEnCours;
}

export function basculerRacine(): void {
  changer({ racineDepliee: !etat.racineDepliee });
}

export function basculerDossier(dossierId: string): void {
  const deplies = new Set(etat.dossiersDeplies);

  if (deplies.has(dossierId)) {
    deplies.delete(dossierId);
  } else {
    deplies.add(dossierId);
  }
  changer({ dossiersDeplies: deplies });
}

/** Déplie « Documentation », le dossier et ses ancêtres (DOC-7, DOC-14). */
export function deplierJusquA(dossierId: string | null): void {
  const arbre = etat.chargement.statut === "pret" ? etat.chargement.arbre : { dossiers: [], pages: [] };
  const deplies = new Set(etat.dossiersDeplies);

  for (const id of ancetres(arbre.dossiers, dossierId)) {
    deplies.add(id);
  }
  if (dossierId !== null) {
    deplies.add(dossierId);
  }
  changer({ racineDepliee: true, dossiersDeplies: deplies });
}

/** DOC-14 : la page ouverte par son adresse a ses dossiers dépliés. */
export function deplierVersLaPage(pageId: string): void {
  if (etat.chargement.statut !== "pret") {
    return;
  }

  const page = etat.chargement.arbre.pages.find((candidate) => candidate.id === pageId);
  if (page !== undefined) {
    deplierJusquA(page.dossierId);
  }
}

export function commencerRenommage(element: ElementDeLArbre | null): void {
  changer({ enRenommage: element });
}

export function marquerPageNeuve(pageId: string | null): void {
  changer({ pageNeuve: pageId });
}

/** Le titre tapé dans la page s'affiche aussitôt dans l'arbre, avant l'enregistrement. */
export function afficherTitre(pageId: string, titre: string): void {
  if (etat.chargement.statut !== "pret") {
    return;
  }

  const arbre = etat.chargement.arbre;
  const pages = arbre.pages.map((page) => (page.id === pageId ? { ...page, titre } : page));
  changer({ chargement: { statut: "pret", arbre: { ...arbre, pages } } });
}

/* « Rename » dans l'arbre sur une page ouverte : c'est son écran qui écrit le titre, pour qu'un
   enregistrement en attente ne remette pas l'ancien. L'écran s'abonne tant qu'il est monté. */
const ecransDePage = new Map<string, (titre: string) => void>();

export function ecouterRenommage(pageId: string, reprendre: (titre: string) => void): () => void {
  ecransDePage.set(pageId, reprendre);
  return () => {
    if (ecransDePage.get(pageId) === reprendre) {
      ecransDePage.delete(pageId);
    }
  };
}

/** Rend vrai si l'écran de la page est ouvert et a repris le titre. */
export function confierRenommageALEcran(pageId: string, titre: string): boolean {
  const reprendre = ecransDePage.get(pageId);
  reprendre?.(titre);
  return reprendre !== undefined;
}
