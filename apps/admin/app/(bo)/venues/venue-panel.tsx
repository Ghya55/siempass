"use client";

import { useNaviguer } from "@/app/components/coque-contexte";
import { useState, type FC } from "react";
import { Button } from "@/app/components/button";
import { Field, type FieldOption } from "@/app/components/field";
import { FormAlert } from "@/app/components/form-alert";
import { SidePanel } from "@/app/components/side-panel";
import { cheminEditeurDuLieu } from "@/app/lib/chemins";
import { PASTILLE_DE_L_ETAT } from "@/app/lib/etat";
import {
  erreursDesChamps,
  MESSAGE_PUBLICATION_INCOMPLETE,
  OPTIONS_DE_CATEGORIE,
  saisieDuLieu,
  SAISIE_VIDE,
  type ChampDuLieu,
  type ErreursLieu,
  type Lieu,
  type ResultatLieu,
  type SaisieLieu,
} from "./lieu";

type Ecriture = (saisie: SaisieLieu) => Promise<ResultatLieu>;

/* La fiche s'ouvre sur un lieu existant, ou en création (VEN-37). En création, le partenaire
   peut être déjà choisi : la page est filtrée sur lui (VEN-22) ; seule « Save » existe. */
export type VenuePanelMode =
  | { readonly kind: "creation"; readonly partenaireId: string; readonly onCreate: Ecriture }
  | {
      readonly kind: "fiche";
      readonly lieu: Lieu;
      readonly onSave: Ecriture;
      readonly onPublish: Ecriture;
      readonly onBackToDraft: () => Promise<ResultatLieu>;
    };

export type VenuePanelProps = {
  mode: VenuePanelMode;
  partnerOptions: readonly FieldOption[];
  enCours: boolean;
  onClose: () => void;
};

/* Fiche du lieu, en panneau de droite (340:5440 brouillon, 340:5773 en ligne, 340:6108 création,
   340:6451 création avec partenaire, 340:6674 nom et partenaire requis, 340:7019 erreurs de
   publication). « Save » est la seule action principale, en pied ; « Publish », « Back to draft »
   et « Edit page » sont secondaires, sous l'en-tête.
   Les champs exigés sont vérifiés par l'action serveur ; le panneau affiche ce qu'elle répond.
   Fermer le panneau avec des modifications non enregistrées ne demande rien (VEN-26). */
export const VenuePanel: FC<VenuePanelProps> = ({
  mode,
  partnerOptions,
  enCours,
  onClose,
}) => {
  const naviguer = useNaviguer();
  const [saisie, setSaisie] = useState<SaisieLieu>(() => saisieInitiale(mode));
  const [erreurs, setErreurs] = useState<ErreursLieu>({});
  const [alertePublication, setAlertePublication] = useState(false);

  const changer = (champ: ChampDuLieu) => {
    return (valeur: string): void => {
      setSaisie((precedente) => ({ ...precedente, [champ]: valeur }));
    };
  };

  /* Une seule lecture de la réponse pour les trois écritures : champs fautifs et message de
     publication (VEN-23, VEN-24), ou rien si tout est passé. */
  const afficher = (resultat: ResultatLieu): void => {
    if (resultat.statut === "incomplet") {
      setErreurs(erreursDesChamps(resultat.champs));
      setAlertePublication(resultat.messagePublication);
      return;
    }

    setErreurs({});
    setAlertePublication(false);
  };

  const ecrire = async (ecriture: () => Promise<ResultatLieu>): Promise<void> => {
    afficher(await ecriture());
  };

  const champ = (nom: ChampDuLieu) => ({
    name: nom,
    value: saisie[nom],
    onChange: changer(nom),
    erreur: erreurs[nom] ?? null,
  });

  return (
    <SidePanel
      actions={
        mode.kind === "creation" ? undefined : (
          <>
            {mode.lieu.etat === "en ligne" ? (
              <Button
                disabled={enCours}
                label="Back to draft"
                onClick={() => {
                  void ecrire(mode.onBackToDraft);
                }}
                tone="secondary"
              />
            ) : (
              <Button
                disabled={enCours}
                label="Publish"
                onClick={() => {
                  void ecrire(() => mode.onPublish(saisie));
                }}
                tone="secondary"
              />
            )}
            <Button
              disabled={enCours}
              label="Edit page"
              onClick={() => {
                naviguer(cheminEditeurDuLieu(mode.lieu.id));
              }}
              tone="secondary"
            />
          </>
        )
      }
      closeLabel="Close"
      onClose={onClose}
      onSubmit={() => {
        void ecrire(() => (mode.kind === "creation" ? mode.onCreate(saisie) : mode.onSave(saisie)));
      }}
      primaryAction={<Button disabled={enCours} label="Save" tone="primary" type="submit" />}
      status={mode.kind === "creation" ? undefined : PASTILLE_DE_L_ETAT[mode.lieu.etat]}
      subtitle={mode.kind === "creation" ? undefined : (mode.lieu.adresse ?? undefined)}
      title={mode.kind === "creation" ? "New venue" : mode.lieu.nom}
    >
      {alertePublication && <FormAlert message={MESSAGE_PUBLICATION_INCOMPLETE} />}
      <Field {...champ("nom")} isOptional={false} kind="text" label="Name" />
      <Field {...champ("tagline")} isOptional={false} kind="text" label="Tagline" />
      <Field
        {...champ("partenaire_id")}
        isOptional={false}
        kind="select"
        label="Partner"
        options={partnerOptions}
        placeholder="Choose a partner"
      />
      <Field
        {...champ("categorie")}
        isOptional={false}
        kind="select"
        label="Category"
        options={OPTIONS_DE_CATEGORIE}
        placeholder="Choose a category"
      />
      <Field {...champ("adresse")} isOptional={false} kind="text" label="Address" />
      <Field {...champ("lien_maps")} isOptional kind="text" label="Google Maps link" />
      <Field {...champ("horaires")} isOptional kind="text" label="Opening hours" />
      <Field {...champ("avantage")} isOptional={false} kind="text" label="Perk for pass holders" />
    </SidePanel>
  );
};

function saisieInitiale(mode: VenuePanelMode): SaisieLieu {
  return mode.kind === "creation" ? { ...SAISIE_VIDE, partenaire_id: mode.partenaireId } : saisieDuLieu(mode.lieu);
}
