"use client";

import type { FC } from "react";
import { Calendar, ChevronDown, Image as ImageIcon } from "lucide-react";
import { FieldError } from "./field-error";
import styles from "./field.module.css";

type FieldCommun = {
  label: string;
  isOptional: boolean;
};

type FieldEditable = FieldCommun & {
  name: string;
  value: string;
  onChange: (valeur: string) => void;
  /* `null` tant que le champ n'est pas fautif : state=error du Figma (PART-11, VEN-23). */
  erreur: string | null;
};

type FieldSaisie = FieldEditable & {
  /* « date » (333:642) : le Figma dessine « 31 Dec 2026 » et une icône de calendrier. Décision
     de Richard : le sélecteur natif du navigateur reste, habillé au thème ; il garde le clavier
     et une valeur `AAAA-MM-JJ` sans analyse de texte, son affichage suit la langue du navigateur. */
  kind: "text" | "password" | "multiline" | "date";
  /* Indication au gestionnaire de mots de passe du navigateur. Absent : comportement par défaut. */
  autoComplete?: string;
  /* Exemple grisé d'un champ vide (isEmpty=true, 284:506). Absent : champ vide. */
  placeholder?: string;
  /* Le curseur est dans le champ à l'ouverture de l'écran (« Name » d'un nouveau lead, bloc 3). */
  autoFocus?: boolean;
  /* Clavier du téléphone adapté à la saisie : « email » (connexion), « url » (lien Maps). Ces deux
     saisies ne prennent ni majuscule automatique ni correction. Absent : clavier de texte. */
  inputMode?: "email" | "url";
};

export type FieldOption = {
  readonly value: string;
  readonly label: string;
};

type FieldSelect = FieldEditable & {
  kind: "select";
  /* isEmpty=true (284:561) : le texte grisé tant que `value` est vide. */
  placeholder: string;
  options: readonly FieldOption[];
};

type FieldPhoto = FieldCommun & {
  kind: "photo";
  placeholder: string;
};

export type FieldProps = FieldSaisie | FieldSelect | FieldPhoto;

/* Figma `Field` (284:593) : champ de formulaire avec libellé. isOptional affiche « Optional ».
   Les propriétés `state` et `isEmpty` du Figma se déduisent des données : `erreur` non nulle donne
   state=error, le focus est celui du navigateur, une valeur vide donne isEmpty=true. */
export const Field: FC<FieldProps> = (props) => {
  const { label, isOptional } = props;
  const idChamp = props.kind === "photo" ? undefined : props.name;

  return (
    <div className={styles.champ}>
      <label className={styles.ligneLabel} htmlFor={idChamp}>
        <span className={styles.label}>{label}</span>
        {isOptional && <span className={styles.facultatif}>Optional</span>}
      </label>
      {(props.kind === "text" || props.kind === "password") && (
        <input
          aria-invalid={props.erreur !== null}
          autoCapitalize={props.inputMode === undefined ? undefined : "none"}
          autoComplete={props.autoComplete}
          autoCorrect={props.inputMode === undefined ? undefined : "off"}
          autoFocus={props.autoFocus}
          className={`${styles.saisie} ${props.erreur !== null ? styles.saisieFautive : ""}`}
          inputMode={props.inputMode}
          spellCheck={props.inputMode === undefined ? undefined : false}
          id={props.name}
          name={props.name}
          onChange={(evenement) => {
            props.onChange(evenement.target.value);
          }}
          placeholder={props.placeholder}
          type={props.kind}
          value={props.value}
        />
      )}
      {props.kind === "date" && <SaisieDeDate {...props} />}
      {props.kind === "multiline" && (
        <textarea
          aria-invalid={props.erreur !== null}
          className={`${styles.saisie} ${styles.multiligne} ${props.erreur !== null ? styles.saisieFautive : ""}`}
          id={props.name}
          name={props.name}
          onChange={(evenement) => {
            props.onChange(evenement.target.value);
          }}
          placeholder={props.placeholder}
          value={props.value}
        />
      )}
      {props.kind === "select" && <ListeDeroulante {...props} />}
      {props.kind === "photo" && (
        /* L'envoi de fichier n'est pas fait ici : la zone du Figma est rendue telle quelle,
           inerte. Aucun écran ne s'en sert aujourd'hui. */
        <div aria-disabled="true" className={styles.photo}>
          <ImageIcon aria-hidden="true" size={20} />
          {props.placeholder}
        </div>
      )}
      {props.kind !== "photo" && props.erreur !== null && <FieldError message={props.erreur} />}
    </div>
  );
};

/* kind=date (333:642) : le champ natif, et l'icône de calendrier du Figma posée à droite. Le
   bouton natif du sélecteur, rendu invisible, recouvre l'icône : c'est lui qui reçoit le clic.
   Là où le navigateur n'a pas ce bouton (Firefox), il garde sa propre icône et celle-ci est
   cachée (voir la feuille de style). */
const SaisieDeDate: FC<FieldSaisie> = ({ name, value, onChange, erreur }) => {
  return (
    <div className={styles.cadre}>
      <input
        aria-invalid={erreur !== null}
        className={`${styles.saisie} ${styles.date} ${erreur !== null ? styles.saisieFautive : ""}`}
        id={name}
        name={name}
        onChange={(evenement) => {
          onChange(evenement.target.value);
        }}
        type="date"
        value={value}
      />
      <span aria-hidden="true" className={`${styles.icone} ${styles.iconeDate}`}>
        <Calendar size={20} />
      </span>
    </div>
  );
};

/* kind=select : la liste native du navigateur, habillée comme le champ du Figma (chevron à
   droite). Une liste native garde le clavier et les lecteurs d'écran sans rien réécrire. */
const ListeDeroulante: FC<FieldSelect> = ({ name, value, onChange, erreur, placeholder, options }) => {
  const classes = [
    styles.saisie,
    styles.liste,
    value === "" ? styles.listeVide : "",
    erreur !== null ? styles.saisieFautive : "",
  ].join(" ");

  return (
    <div className={styles.cadre}>
      <select
        aria-invalid={erreur !== null}
        className={classes}
        id={name}
        name={name}
        onChange={(evenement) => {
          onChange(evenement.target.value);
        }}
        value={value}
      >
        <option disabled value="">
          {placeholder}
        </option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <span aria-hidden="true" className={styles.icone}>
        <ChevronDown size={20} />
      </span>
    </div>
  );
};
