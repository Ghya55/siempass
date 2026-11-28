"use client";

import { useEffect, useState, type FC } from "react";
import { Button } from "../components/button";
import { Field } from "../components/field";
import { PanelHeader } from "../components/panel-header";
import {
  champsManquants,
  erreursDesChamps,
  SAISIE_VIDE,
  type ErreursSaisie,
  type SaisiePartenaire,
} from "./partenaire";
import styles from "./add-partner-dialog.module.css";

export type AddPartnerDialogProps = {
  onCancel: () => void;
  onSave: (saisie: SaisiePartenaire) => Promise<boolean>;
  enCours: boolean;
};

export const AddPartnerDialog: FC<AddPartnerDialogProps> = ({ onCancel, onSave, enCours }) => {
  const [saisie, setSaisie] = useState<SaisiePartenaire>(SAISIE_VIDE);
  const [erreurs, setErreurs] = useState<ErreursSaisie>({});

  useEffect(() => {
    const surTouche = (evenement: KeyboardEvent): void => {
      if (evenement.key === "Escape") {
        onCancel();
      }
    };

    document.addEventListener("keydown", surTouche);

    return () => {
      document.removeEventListener("keydown", surTouche);
    };
  }, [onCancel]);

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
    <div className={styles.scrim}>
      <div aria-labelledby="titre-ajout" aria-modal="true" className={styles.modale} role="dialog">
        {/* Le cadre « ajout » de « BO v3 » (267:103) dessine une page pleine : ce passage n'est pas
            décidé. La modale reste une modale ; seuls le style des champs et des boutons, et les
            deux exemples grisés (Phone, Email), viennent de ce cadre.
            FIGMA-MANQUANT: la modale (7:42) n'est pas redessinée sans son groupe « The venue »
            (PART-2, VEN-15) : le groupe est retiré, la largeur du Figma gardée. Son sous-titre
            parle encore d'un brouillon, alors que le partenaire n'a plus d'état (VEN-36) :
            texte du Figma gardé, signalé à Alex et Quentin. */}
        <PanelHeader
          closeLabel="Close"
          onClose={onCancel}
          state={null}
          subtitle="It will be created as a draft: nothing goes live on the site."
          title="Add partner"
        />
        <form
          className={styles.formulaire}
          noValidate
          onSubmit={(evenement) => {
            evenement.preventDefault();
            envoyer();
          }}
        >
          <div className={styles.groupes}>
            <fieldset className={styles.groupe}>
              <legend className={styles.titreGroupe}>
                <span className={styles.nomGroupe}>Contact</span>
                <span className={styles.sousTitreGroupe}>Never shown to the public.</span>
              </legend>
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
            </fieldset>
          </div>
          <div className={styles.actions}>
            <Button disabled={enCours} label="Cancel" onClick={onCancel} tone="secondary" />
            {/* Bouton d'envoi : le contrôle des champs se fait dans onSubmit du formulaire. */}
            <Button disabled={enCours} label="Save" tone="primary" type="submit" />
          </div>
        </form>
      </div>
    </div>
  );
};
