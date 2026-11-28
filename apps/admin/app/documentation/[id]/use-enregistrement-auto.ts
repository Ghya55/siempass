"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { enregistrerPage } from "../actions";
import { empreinteDuContenu, type ContenuDePage } from "@siempass/feature-documentation-editor/blocs";

/** DOC-13 : « peu après une pause ». Choix technique : 800 ms après la dernière frappe. */
const DELAI_APRES_PAUSE_MS = 800;

export type EtatEnregistrement = "enregistre" | "en-cours" | "echec";

export type EnregistrementAuto = {
  /** « Saved », « Saving… », « Couldn't save » (DOC-13, DOC-16). */
  readonly etat: EtatEnregistrement;
  /** Le contenu a changé : il partira après la pause. */
  readonly modifier: (contenu: ContenuDePage) => void;
  /** « Try again » (DOC-16) : renvoie tout de suite. */
  readonly reessayer: () => void;
  /** Ce qui est à l'écran n'est pas en base (DOC-17). */
  readonly aDesModificationsNonEnregistrees: boolean;
};

/**
 * L'enregistrement automatique d'une page (DOC-13, DOC-16, DOC-17, DOC-19).
 *
 * Un seul envoi à la fois ; ce qui change pendant un envoi part juste après. Ce qui est
 * enregistré se mesure par empreinte, pas par drapeau : revenir au texte enregistré ramène à
 * « Saved ». À la sortie de la page (démontage, onglet masqué ou fermé), ce qui reste part tout
 * de suite. Un échec garde le contenu à l'écran ; la prochaine modification ou « Try again »
 * renvoie.
 */
export function useEnregistrementAuto(pageId: string, initial: ContenuDePage, actif: boolean): EnregistrementAuto {
  const [etat, setEtat] = useState<EtatEnregistrement>("enregistre");
  const [nonEnregistre, setNonEnregistre] = useState(false);

  const dernier = useRef<ContenuDePage>(initial);
  const empreinteEnregistree = useRef(empreinteDuContenu(initial));
  const enVol = useRef(false);
  const minuteur = useRef<ReturnType<typeof setTimeout> | null>(null);

  const annulerMinuteur = (): void => {
    if (minuteur.current !== null) {
      clearTimeout(minuteur.current);
      minuteur.current = null;
    }
  };

  /* Envoie jusqu'à ce que la base ait ce qui est à l'écran : ce qui change pendant un envoi part
     au tour suivant. Un échec arrête la boucle ; la prochaine modification ou « Try again » la
     relance. */
  const envoyer = useCallback(async (): Promise<void> => {
    annulerMinuteur();
    if (enVol.current) {
      return;
    }

    enVol.current = true;
    try {
      while (empreinteDuContenu(dernier.current) !== empreinteEnregistree.current) {
        const contenu = dernier.current;
        setEtat("en-cours");
        const reussi = await enregistrerPage(pageId, contenu)
          .then((resultat) => resultat.statut === "ok")
          /* L'action n'a pas répondu (réseau coupé, DOC-28 ; session expirée, DOC-19). */
          .catch(() => false);

        if (!reussi) {
          setEtat("echec");
          return;
        }
        empreinteEnregistree.current = empreinteDuContenu(contenu);
      }
      setEtat("enregistre");
      setNonEnregistre(false);
    } finally {
      enVol.current = false;
    }
  }, [pageId]);

  const envoyerSansAttendre = useCallback((): void => {
    void envoyer();
  }, [envoyer]);

  const modifier = useCallback(
    (contenu: ContenuDePage) => {
      if (!actif) {
        return;
      }
      dernier.current = contenu;
      const change = empreinteDuContenu(contenu) !== empreinteEnregistree.current;
      setNonEnregistre(change || enVol.current);
      if (!change) {
        annulerMinuteur();
        return;
      }
      setEtat((precedent) => (precedent === "echec" ? precedent : "en-cours"));
      annulerMinuteur();
      minuteur.current = setTimeout(envoyerSansAttendre, DELAI_APRES_PAUSE_MS);
    },
    [actif, envoyerSansAttendre],
  );

  /* Sortie de la page : on n'attend pas la pause. */
  useEffect(() => {
    const auMasquage = (): void => {
      if (document.visibilityState === "hidden") {
        envoyerSansAttendre();
      }
    };
    document.addEventListener("visibilitychange", auMasquage);
    window.addEventListener("pagehide", envoyerSansAttendre);

    return () => {
      document.removeEventListener("visibilitychange", auMasquage);
      window.removeEventListener("pagehide", envoyerSansAttendre);
      envoyerSansAttendre();
    };
  }, [envoyerSansAttendre]);

  return {
    etat,
    modifier,
    reessayer: envoyerSansAttendre,
    aDesModificationsNonEnregistrees: nonEnregistre || etat === "echec",
  };
}
