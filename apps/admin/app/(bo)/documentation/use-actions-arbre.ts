"use client";

import { usePathname } from "next/navigation";
import { useCallback, useState } from "react";
import { useNaviguer } from "@/app/components/coque-contexte";
import { MESSAGE_ECHEC_ENREGISTREMENT, type ResultatEcriture } from "@/app/lib/ecriture";
import {
  creerDossier,
  creerPage,
  deplacer,
  dupliquer,
  mettreALaCorbeille,
  renommer,
  type ResultatCreation,
} from "./actions";
import {
  CHEMIN_DOCUMENTATION,
  cheminDeLaPage,
  contientLaPage,
  estUnIdentifiant,
  type Arbre,
  type ElementDeLArbre,
} from "./arbre";
import {
  afficherTitre,
  commencerRenommage,
  confierRenommageALEcran,
  deplierJusquA,
  marquerPageNeuve,
  rechargerArbre,
} from "./use-arbre";

export type DemanderSortie = ((sortir: () => void) => void) | undefined;

export type ActionsDeLArbre = {
  /** Va à une adresse, en passant par la confirmation de l'écran ouvert s'il en a une (DOC-17). */
  readonly naviguer: (vers: string) => void;
  readonly nouvellePage: (dossierId: string | null) => void;
  readonly nouveauDossier: (parentId: string | null) => void;
  readonly renommerElement: (element: ElementDeLArbre, nom: string) => void;
  readonly dupliquerElement: (element: ElementDeLArbre) => void;
  readonly deplacerElement: (element: ElementDeLArbre, destination: string | null) => void;
  readonly supprimerElement: (element: ElementDeLArbre) => void;
  /** Le dernier échec d'une action de l'arbre ; nul sinon. */
  readonly erreur: string | null;
  /** La page ouverte, d'après l'adresse ; nulle hors d'une page. */
  readonly pageOuverte: string | null;
};

const PREFIXE_PAGE = `${CHEMIN_DOCUMENTATION}/`;

function pageDeLAdresse(chemin: string): string | null {
  const segment = chemin.startsWith(PREFIXE_PAGE) ? chemin.slice(PREFIXE_PAGE.length) : "";
  return estUnIdentifiant(segment) ? segment : null;
}

/** Les gestes de l'arbre (bloc 2) : chaque action serveur, puis l'arbre relu. */
export function useActionsDeLArbre(arbre: Arbre | null, demanderSortie: DemanderSortie): ActionsDeLArbre {
  /* Annonce l'appui à la coque avant de naviguer : menu actif et squelette immédiats. */
  const aller = useNaviguer();
  const chemin = usePathname();
  const pageOuverte = pageDeLAdresse(chemin);
  const [erreur, setErreur] = useState<string | null>(null);

  const naviguer = useCallback(
    (vers: string) => {
      if (demanderSortie === undefined) {
        aller(vers);
        return;
      }
      demanderSortie(() => {
        aller(vers);
      });
    },
    [demanderSortie, aller],
  );

  /* Une écriture, puis l'arbre relu. Rend le résultat de l'action, ou nul si elle n'a pas
     répondu ; un échec se montre sous « Documentation ». */
  const ecrire = useCallback(
    async <Resultat extends ResultatEcriture | ResultatCreation>(ecriture: () => Promise<Resultat>): Promise<Resultat | null> => {
      setErreur(null);
      try {
        const resultat = await ecriture();
        if (resultat.statut === "erreur") {
          setErreur(resultat.message);
        }
        return resultat;
      } catch (cause) {
        /* L'action n'a pas répondu (réseau, session) : même message qu'un refus de la base. */
        console.error("Action impossible — arbre de Documentation", cause);
        setErreur(MESSAGE_ECHEC_ENREGISTREMENT);
        return null;
      } finally {
        await rechargerArbre();
      }
    },
    [],
  );

  /* DOC-7 : la page est créée tout de suite, son dossier se déplie, elle s'ouvre, saisie dans le
     titre. La confirmation de sortie vient d'abord : « Stay » ne crée rien. */
  const nouvellePage = useCallback(
    (dossierId: string | null) => {
      const creer = (): void => {
        void (async () => {
          const creee = await ecrire(() => creerPage(dossierId));
          if (creee?.statut === "ok") {
            deplierJusquA(dossierId);
            marquerPageNeuve(creee.id);
            aller(cheminDeLaPage(creee.id));
          }
        })();
      };

      if (demanderSortie === undefined) {
        creer();
      } else {
        demanderSortie(creer);
      }
    },
    [demanderSortie, ecrire, aller],
  );

  /* DOC-8 : le dossier existe dès le clic, sous le nom « New folder », sélectionné pour la saisie. */
  const nouveauDossier = useCallback(
    (parentId: string | null) => {
      void (async () => {
        const cree = await ecrire(() => creerDossier(parentId));
        if (cree?.statut === "ok") {
          deplierJusquA(parentId);
          commencerRenommage({ genre: "dossier", id: cree.id });
        }
      })();
    },
    [ecrire],
  );

  const renommerElement = useCallback(
    (element: ElementDeLArbre, nom: string) => {
      commencerRenommage(null);
      if (element.genre === "page") {
        afficherTitre(element.id, nom);
        /* L'écran de la page, s'il est ouvert, a son propre enregistrement : il reprend le titre. */
        if (confierRenommageALEcran(element.id, nom)) {
          return;
        }
      }
      void ecrire(() => renommer(element, nom));
    },
    [ecrire],
  );

  const dupliquerElement = useCallback(
    (element: ElementDeLArbre) => {
      void ecrire(() => dupliquer(element));
    },
    [ecrire],
  );

  const deplacerElement = useCallback(
    (element: ElementDeLArbre, destination: string | null) => {
      void (async () => {
        if ((await ecrire(() => deplacer(element, destination)))?.statut === "ok") {
          deplierJusquA(destination);
        }
      })();
    },
    [ecrire],
  );

  /* DOC-40, DOC-44 : sans confirmation ; si la page ouverte part avec, la page Documentation
     s'affiche. Pas de « Leave without saving? » : la page reste enregistrable depuis la
     corbeille (DOC-47), son écran écrit ce qui reste en partant. */
  const supprimerElement = useCallback(
    (element: ElementDeLArbre) => {
      const pageQuitteLArbre = pageOuverte !== null && arbre !== null && contientLaPage(arbre, element, pageOuverte);
      void (async () => {
        if ((await ecrire(() => mettreALaCorbeille(element)))?.statut === "ok" && pageQuitteLArbre) {
          aller(CHEMIN_DOCUMENTATION);
        }
      })();
    },
    [arbre, ecrire, pageOuverte, aller],
  );

  return {
    naviguer,
    nouvellePage,
    nouveauDossier,
    renommerElement,
    dupliquerElement,
    deplacerElement,
    supprimerElement,
    erreur,
    pageOuverte,
  };
}
