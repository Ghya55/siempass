"use client";

import { useState, type FC } from "react";
import { Button } from "@/app/components/button";
import { Dialog } from "@/app/components/dialog";
import { DialogOverlay } from "@/app/components/dialog-overlay";
import { Field } from "@/app/components/field";
import { PanelSection } from "@/app/components/panel-section";
import {
  champsManquants,
  erreursDesChamps,
  SAISIE_VIDE,
  type ErreursSaisie,
  type SaisiePartenaire,
} from "./partenaire";

const ID_DU_TITRE = "add-partner-title" as const;

export type AddPartnerDialogProps = {
  onCancel: () => void;
  onSave: (saisie: SaisiePartenaire) => Promise<boolean>;
  enCours: boolean;
};

/* Ajout d'un partenaire, en modale (339:1895, champs requis 339:2229). Le contact seulement
   (PART-2) : le partenaire n'a ni lieu ni état. Échap, la croix et « Cancel » ferment sans rien
   enregistrer. */
export const AddPartnerDialog: FC<AddPartnerDialogProps> = ({ onCancel, onSave, enCours }) => {
  const [saisie, setSaisie] = useState<SaisiePartenaire>(SAISIE_VIDE);
  const [erreurs, setErreurs] = useState<ErreursSaisie>({});

  const changer = (champ: keyof SaisiePartenaire) => {
    return (valeur: string): void => {
      setSaisie((precedente) => ({ ...precedente, [champ]: valeur }));
    };
  };

  /* PART-11 : un champ obligatoire vide empêche l'enregistrement et porte son message. */
  const envoyer = (): void => {
    const manquants = champsManquants(saisie);

    if (manquants.length > 0) {
      setErreurs(erreursDesChamps(manquants));
      return;
    }

    setErreurs({});
    void onSave(saisie);
  };

  return (
    <DialogOverlay isOpen labelledBy={ID_DU_TITRE} onDismiss={onCancel}>
      <Dialog
        close={{ label: "Close", onClose: onCancel }}
        onSubmit={envoyer}
        /* Bouton d'envoi : le contrôle des champs se fait à l'envoi du formulaire. */
        primaryAction={<Button disabled={enCours} label="Save" tone="primary" type="submit" />}
        secondaryAction={<Button disabled={enCours} label="Cancel" onClick={onCancel} tone="secondary" />}
        title="Add partner"
        titleId={ID_DU_TITRE}
      >
        <PanelSection description="Never shown to the public." title="Contact">
          <Field
            erreur={erreurs.contact_prenom ?? null}
            isOptional={false}
            kind="text"
            label="First name"
            name="contact_prenom"
            onChange={changer("contact_prenom")}
            value={saisie.contact_prenom}
          />
          <Field
            erreur={erreurs.contact_nom ?? null}
            isOptional={false}
            kind="text"
            label="Last name"
            name="contact_nom"
            onChange={changer("contact_nom")}
            value={saisie.contact_nom}
          />
          <Field
            erreur={erreurs.contact_telephone ?? null}
            isOptional={false}
            kind="text"
            label="Phone"
            name="contact_telephone"
            onChange={changer("contact_telephone")}
            placeholder="+855 12 345 678"
            value={saisie.contact_telephone}
          />
          <Field
            erreur={null}
            isOptional
            kind="text"
            label="Email"
            name="contact_email"
            onChange={changer("contact_email")}
            placeholder="name@example.com"
            value={saisie.contact_email}
          />
        </PanelSection>
      </Dialog>
    </DialogOverlay>
  );
};
