"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { clientNavigateur } from "@/app/lib/supabase-navigateur";
import { BUCKET_DES_PHOTOS, PHOTOS_PAR_LEAD } from "./lead";
import type { PhotoAffichee } from "./leads-serveur";
import { reduirePhoto, TYPE_DES_PHOTOS } from "./reduire-photo";

/* Une photo du formulaire, dans l'ordre d'ajout (LEAD-4). */
export type PhotoDuFormulaire =
  | {
      readonly etat: "prete";
      readonly cle: string;
      readonly chemin: string;
      /* Adresse signée (photo déjà enregistrée) ou locale (photo envoyée ici) ; `null` : aucune. */
      readonly apercu: string | null;
      /* « lead » : enregistrée sur le lead avant cette modification ; « envoi » : envoyée ici. */
      readonly origine: "lead" | "envoi";
    }
  | { readonly etat: "envoi"; readonly cle: string; readonly chemin: string; readonly source: Blob }
  | { readonly etat: "echec"; readonly cle: string; readonly chemin: string; readonly source: Blob };

export type PhotosDuLead = {
  readonly photos: readonly PhotoDuFormulaire[];
  readonly ajouter: (fichiers: File[]) => void;
  readonly reessayer: (cle: string) => void;
  readonly retirer: (cle: string) => void;
  /* LEAD-16 : plus de photos choisies d'un coup qu'il ne restait de place. */
  readonly tropDePhotos: boolean;
  /* LEAD-17 : « Save » attend la fin des envois. */
  readonly envoiEnCours: boolean;
  /* Les chemins à enregistrer sur le lead : les photos prêtes, dans l'ordre. Une photo en échec
     n'est pas gardée (LEAD-17). */
  readonly cheminsAEnregistrer: string[];
  readonly estModifie: boolean;
  /* Après un « Save » réussi : les fichiers des photos retirées du lead sont supprimés. */
  readonly apresEnregistrement: () => Promise<void>;
  /* « Discard » : les fichiers envoyés pendant cette saisie, jamais enregistrés, sont supprimés. */
  readonly abandonner: () => Promise<void>;
};

/**
 * Les photos du formulaire d'un lead. Chaque photo part dès qu'elle est choisie (LEAD-17), réduite
 * (LEAD-26), dans le dossier du lead `<id>/` du bucket privé ; l'identifiant d'un nouveau lead est
 * tiré par l'écran avant « Save » pour cela.
 *
 * Retirer une photo retire son fichier : tout de suite pour une photo envoyée pendant cette saisie
 * (rien ne la référence) ; après « Save » pour une photo déjà enregistrée sur le lead, qui reste
 * en place si la modification est abandonnée.
 */
export function usePhotosDuLead(leadId: string, initiales: readonly PhotoAffichee[]): PhotosDuLead {
  const [photos, setPhotos] = useState<readonly PhotoDuFormulaire[]>(() =>
    initiales.map((photo) => ({
      etat: "prete",
      cle: photo.chemin,
      chemin: photo.chemin,
      apercu: photo.adresse,
      origine: "lead",
    })),
  );
  const [tropDePhotos, setTropDePhotos] = useState(false);
  /* Les clés des photos encore dans le formulaire : un envoi qui se termine après le retrait de
     sa photo (ou l'abandon de la saisie) supprime son fichier au lieu de l'afficher. */
  const presentes = useRef(new Set(initiales.map((photo) => photo.chemin)));
  const retireesDuLead = useRef<string[]>([]);
  const apercusLocaux = useRef<string[]>([]);

  useEffect(() => {
    const aLiberer = apercusLocaux.current;
    return () => {
      for (const adresse of aLiberer) {
        URL.revokeObjectURL(adresse);
      }
    };
  }, []);

  const remplacer = useCallback((cle: string, photo: PhotoDuFormulaire) => {
    setPhotos((actuelles) => actuelles.map((actuelle) => (actuelle.cle === cle ? photo : actuelle)));
  }, []);

  const envoyer = useCallback(
    async (cle: string, chemin: string, source: Blob) => {
      try {
        const reduite = await reduirePhoto(source);
        const { error } = await clientNavigateur()
          .storage.from(BUCKET_DES_PHOTOS)
          .upload(chemin, reduite, { contentType: TYPE_DES_PHOTOS, upsert: false });
        if (error !== null) {
          throw error;
        }
        if (!presentes.current.has(cle)) {
          await supprimerLesFichiers([chemin]);
          return;
        }
        const apercu = URL.createObjectURL(reduite);
        apercusLocaux.current.push(apercu);
        remplacer(cle, { etat: "prete", cle, chemin, apercu, origine: "envoi" });
      } catch {
        if (presentes.current.has(cle)) {
          remplacer(cle, { etat: "echec", cle, chemin, source });
        }
      }
    },
    [remplacer],
  );

  const ajouter = useCallback(
    (fichiers: File[]) => {
      const place = PHOTOS_PAR_LEAD - presentes.current.size;
      const gardes = fichiers.slice(0, Math.max(place, 0));
      setTropDePhotos(fichiers.length > gardes.length);
      const nouvelles = gardes.map((source) => {
        const cle = crypto.randomUUID();
        presentes.current.add(cle);
        return { etat: "envoi" as const, cle, chemin: `${leadId}/${cle}.jpg`, source };
      });
      setPhotos((actuelles) => [...actuelles, ...nouvelles]);
      for (const photo of nouvelles) {
        void envoyer(photo.cle, photo.chemin, photo.source);
      }
    },
    [envoyer, leadId],
  );

  const reessayer = useCallback(
    (cle: string) => {
      const photo = photos.find((candidate) => candidate.cle === cle);
      if (photo === undefined || photo.etat !== "echec") {
        return;
      }
      setTropDePhotos(false);
      remplacer(cle, { etat: "envoi", cle, chemin: photo.chemin, source: photo.source });
      void envoyer(cle, photo.chemin, photo.source);
    },
    [envoyer, photos, remplacer],
  );

  const retirer = useCallback(
    (cle: string) => {
      const photo = photos.find((candidate) => candidate.cle === cle);
      if (photo === undefined) {
        return;
      }
      presentes.current.delete(cle);
      setTropDePhotos(false);
      setPhotos((actuelles) => actuelles.filter((actuelle) => actuelle.cle !== cle));
      if (photo.etat === "prete" && photo.origine === "lead") {
        retireesDuLead.current.push(photo.chemin);
      } else if (photo.etat === "prete") {
        void supprimerLesFichiers([photo.chemin]);
      }
      /* En envoi : supprimé à la fin de l'envoi. En échec : aucun fichier. */
    },
    [photos],
  );

  const apresEnregistrement = useCallback(async () => {
    const aSupprimer = retireesDuLead.current;
    retireesDuLead.current = [];
    await supprimerLesFichiers(aSupprimer);
  }, []);

  const abandonner = useCallback(async () => {
    const envoyees = photos.filter((photo) => photo.etat === "prete" && photo.origine === "envoi");
    presentes.current.clear();
    await supprimerLesFichiers(envoyees.map((photo) => photo.chemin));
  }, [photos]);

  const cheminsAEnregistrer = useMemo(
    () => photos.filter((photo) => photo.etat === "prete").map((photo) => photo.chemin),
    [photos],
  );
  const estModifie = useMemo(
    () =>
      cheminsAEnregistrer.length !== initiales.length ||
      photos.some((photo) => photo.etat !== "prete") ||
      cheminsAEnregistrer.some((chemin, rang) => chemin !== initiales[rang]?.chemin),
    [cheminsAEnregistrer, initiales, photos],
  );

  return {
    photos,
    ajouter,
    reessayer,
    retirer,
    tropDePhotos,
    envoiEnCours: photos.some((photo) => photo.etat === "envoi"),
    cheminsAEnregistrer,
    estModifie,
    apresEnregistrement,
    abandonner,
  };
}

/* Un fichier qui n'a pas pu être supprimé reste dans le dossier du lead, invisible : il partira
   avec le lead (LEAD-8 retire tout le dossier). Rien à montrer à l'écran. */
async function supprimerLesFichiers(chemins: string[]): Promise<void> {
  if (chemins.length === 0) {
    return;
  }
  try {
    await clientNavigateur().storage.from(BUCKET_DES_PHOTOS).remove(chemins);
  } catch {
    /* Réseau coupé : même effet qu'un refus, voir plus haut. */
  }
}
