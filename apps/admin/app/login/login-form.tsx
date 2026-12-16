"use client";

import { useRouter } from "next/navigation";
import { useState, type FC } from "react";
import { Button } from "@/app/components/button";
import { Field } from "@/app/components/field";
import { FormAlert } from "@/app/components/form-alert";
import { CHEMIN_APRES_CONNEXION } from "@/app/lib/chemins";
import { seConnecter } from "./actions";
import styles from "./page.module.css";

/**
 * Formulaire de connexion du back-office (350:2863 ; refus 350:2937, champs vides 350:2972, envoi
 * en cours 350:3012).
 */
export const LoginForm: FC = () => {
  const router = useRouter();
  const [adresse, setAdresse] = useState("");
  const [motDePasse, setMotDePasse] = useState("");
  const [erreur, setErreur] = useState<string | null>(null);
  const [enCours, setEnCours] = useState(false);

  const envoyer = async (): Promise<void> => {
    setEnCours(true);
    setErreur(null);
    const resultat = await seConnecter({ adresse, motDePasse });

    if (resultat.statut === "erreur") {
      setEnCours(false);
      setErreur(resultat.message);
      return;
    }

    /* `enCours` reste à vrai jusqu'à la navigation : le bouton ne redevient pas cliquable entre
       la connexion et l'arrivée sur la liste. */
    router.replace(CHEMIN_APRES_CONNEXION);
    router.refresh();
  };

  return (
    <form
      className={styles.form}
      noValidate
      onSubmit={(evenement) => {
        evenement.preventDefault();
        void envoyer();
      }}
    >
      <Field
        autoComplete="username"
        erreur={null}
        inputMode="email"
        isOptional={false}
        kind="text"
        label="Email"
        name="email"
        onChange={setAdresse}
        value={adresse}
      />
      <Field
        autoComplete="current-password"
        erreur={null}
        isOptional={false}
        kind="password"
        label="Password"
        name="password"
        onChange={setMotDePasse}
        value={motDePasse}
      />
      {/* Le refus porte sur le couple, pas sur un champ : une alerte sous les deux saisies, pour
          ne pas désigner laquelle serait fautive. */}
      {erreur !== null && <FormAlert message={erreur} />}
      <Button disabled={enCours} label="Sign in" tone="primary" type="submit" />
    </form>
  );
};
