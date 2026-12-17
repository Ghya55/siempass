"use client";

import { useCallback, useId, useRef, useState, type FC, type ReactNode } from "react";
import { Pencil } from "lucide-react";
import { BottomSheet } from "@/app/components/bottom-sheet";
import { Button } from "@/app/components/button";
import { FormAlert } from "@/app/components/form-alert";
import { FieldsSkeleton } from "@/app/components/squelettes";
import { useEntreeDHistorique } from "@/app/components/use-entree-d-historique";
import type { DemandeDeFermeture } from "./contenu-de-la-feuille";
import { FormulaireDeLaFeuille } from "./formulaire-de-la-feuille";
import { TEXTES } from "./lead";
import { LectureDuLead } from "./lecture-du-lead";
import type { PanneauDesLeads, PanneauDesLeadsActions } from "./use-panneau-des-leads";
import styles from "./leads.module.css";

export type LeadSheetProps = {
  panneau: PanneauDesLeadsActions;
};

type PanneauOuvert = Exclude<PanneauDesLeads, { readonly etat: "ferme" }>;

/**
 * La fiche d'un lead au téléphone (blocs 3 et 4, LEAD-30) : le même état que le panneau du bureau
 * (`usePanneauDesLeads`), présenté en `BottomSheet` par-dessus la liste. Une seule sheet pour toute
 * l'ouverture : « Lead » en chargement, puis en lecture, se transforme sur place en « Edit lead »
 * (« Edit ») et revient à la lecture (« Save ») sans se fermer ni remonter. La croix ramène
 * toujours à la liste ; le retour du téléphone ou du navigateur vaut la croix (LEAD-19).
 */
export const LeadSheet: FC<LeadSheetProps> = ({ panneau }) => {
  const idDuFormulaire = useId();
  const { affiche, estOuverte, apresSortie } = usePanneauAffiche(panneau.panneau);
  /* La fiche en cours de modification (sa clé, qui change à chaque fiche relue) : après « Save »,
     la fiche relue est en lecture. */
  const [ficheEnModification, setFicheEnModification] = useState<string | null>(null);
  const [occupe, setOccupe] = useState(false);
  const demandeDeFermeture = useRef<DemandeDeFermeture | null>(null);
  const { fermer } = panneau;

  const demanderFermeture = useCallback(() => {
    const demande = demandeDeFermeture.current;
    if (demande === null) {
      fermer();
      return;
    }
    demande();
  }, [fermer]);

  const inscrireFermeture = useCallback((demande: DemandeDeFermeture | null) => {
    demandeDeFermeture.current = demande;
  }, []);

  useEntreeDHistorique({ estOuverte, surRetour: demanderFermeture });

  if (affiche === null) {
    return null;
  }

  const boutonSave = (
    <Button disabled={occupe} form={idDuFormulaire} label="Save" size="lg" tone="primary" type="submit" />
  );
  const boutonEdit = (onClick: (() => void) | undefined): ReactNode => (
    <Button
      disabled={onClick === undefined || occupe}
      icon={<Pencil aria-hidden="true" size={16} />}
      label="Edit"
      size="lg"
      tone="secondary"
      {...(onClick === undefined ? {} : { onClick })}
    />
  );
  const saisie = {
    idDuFormulaire,
    onSaved: panneau.apresEnregistrement,
    onGone: panneau.disparu,
    fermer,
    inscrireAbandon: panneau.inscrireAbandon,
    inscrireFermeture,
    signalerOccupation: setOccupe,
  };

  const vue = ((): { titre: string; pied: ReactNode; corps: ReactNode } => {
    switch (affiche.etat) {
      case "creation":
        return {
          titre: "New lead",
          pied: boutonSave,
          corps: <FormulaireDeLaFeuille key={affiche.leadId} mode={{ kind: "creation", leadId: affiche.leadId }} {...saisie} />,
        };
      case "chargement":
        return {
          titre: "Lead",
          /* FIGMA-MANQUANT: la sheet en chargement n'est pas dessinée. Le pied de la lecture,
             « Edit » inactif ; des champs gris dans le corps, comme le panneau du bureau. */
          pied: boutonEdit(undefined),
          corps: <FieldsSkeleton />,
        };
      case "echec":
        return {
          titre: "Lead",
          pied: boutonEdit(undefined),
          /* FIGMA-MANQUANT, SPEC-MANQUANTE: l'échec de lecture d'une fiche n'est ni dessiné ni
             écrit. Le texte d'échec de la liste (bloc 2), comme au bureau. Attend Ghya. */
          corps: (
            <div className={styles.fiche}>
              <FormAlert message={TEXTES.echecDeLecture} />
            </div>
          ),
        };
      case "fiche": {
        const cle = `${affiche.fiche.lead.id}-${affiche.version}`;
        if (ficheEnModification === cle) {
          return {
            titre: "Edit lead",
            pied: boutonSave,
            corps: <FormulaireDeLaFeuille key={cle} mode={{ kind: "fiche", fiche: affiche.fiche }} {...saisie} />,
          };
        }
        return {
          titre: "Lead",
          pied: boutonEdit(() => {
            setFicheEnModification(cle);
          }),
          corps: (
            <LectureDuLead
              fiche={affiche.fiche}
              key={cle}
              onGone={panneau.disparu}
              onVisibilityChanged={panneau.rafraichir}
              signalerOccupation={setOccupe}
            />
          ),
        };
      }
      default:
        return assertNever(affiche);
    }
  })();

  return (
    <BottomSheet
      actions={vue.pied}
      closeLabel="Close"
      isOpen={estOuverte}
      onClose={demanderFermeture}
      onExited={apresSortie}
      title={vue.titre}
    >
      {vue.corps}
    </BottomSheet>
  );
};

type PanneauAffiche = {
  /* Le panneau à montrer : l'ouvert, ou le dernier ouvert tant que la sheet redescend. */
  readonly affiche: PanneauOuvert | null;
  readonly estOuverte: boolean;
  readonly apresSortie: () => void;
};

/* La sheet redescend avec son contenu : le dernier panneau ouvert reste affiché jusqu'à la fin de
   la sortie. */
function usePanneauAffiche(panneau: PanneauDesLeads): PanneauAffiche {
  const [dernier, setDernier] = useState<PanneauOuvert | null>(panneau.etat === "ferme" ? null : panneau);
  if (panneau.etat !== "ferme" && panneau !== dernier) {
    setDernier(panneau);
  }
  const apresSortie = useCallback(() => {
    setDernier(null);
  }, []);
  const estOuverte = panneau.etat !== "ferme";

  return { affiche: panneau.etat === "ferme" ? dernier : panneau, estOuverte, apresSortie };
}

function assertNever(valeur: never): never {
  throw new Error(`Cas non traité : ${JSON.stringify(valeur)}`);
}
