"use client";

import { useState, type FC } from "react";
import { Search } from "lucide-react";
import type { ModeSelection } from "@siempass/db";
import { CountPill } from "./count-pill";
import { FieldError } from "./field-error";
import { PickRow } from "./pick-row";
import { SegmentedControl } from "./segmented-control";
import styles from "./pick-list.module.css";

export type PickItem = {
  readonly id: string;
  readonly name: string;
  /* La date d'un événement, à droite de sa ligne ; `null` pour un lieu. */
  readonly meta: string | null;
  /* Un lieu en brouillon porte la pastille « Draft » (CAT-7). */
  readonly isDraft: boolean;
};

export type PickListProps = {
  label: string;
  allLabel: string;
  selectedLabel: string;
  /* Variant `mode` du Figma : all (« All … », la liste est celle des exclusions, « Except ») ou
     selected (« Selected … », la liste est celle des choisis). */
  mode: ModeSelection;
  onModeChange: (mode: ModeSelection) => void;
  items: readonly PickItem[];
  /* Chaque mode garde sa propre liste pendant la saisie (choix d'Alex). */
  checkedByMode: Readonly<Record<ModeSelection, readonly string[]>>;
  onToggle: (id: string) => void;
  /* Variant `state=error` du Figma (CAT-21) : bordure danger. */
  hasError: boolean;
  /* `hasErrorMessage` du Figma : le `FieldError` sous la liste (« Add at least one venue or
     event. »). `null` : pas de message. */
  errorMessage: string | null;
};

/**
 * Figma `PickList` (334:758) : cocher vite plusieurs éléments parmi quelques dizaines, en retrouver
 * un par son nom, voir combien sont cochés (CAT-7, CAT-8). Recherche sans texte indicatif, compte
 * des cochés, lignes cochées en tête.
 *
 * Les lignes cochées remontent à l'ouverture et au changement de mode, pas à chaque clic : une
 * ligne qui sauterait sous le pointeur ferait cocher la suivante par erreur.
 */
export const PickList: FC<PickListProps> = ({
  label,
  allLabel,
  selectedLabel,
  mode,
  onModeChange,
  items,
  checkedByMode,
  onToggle,
  hasError,
  errorMessage,
}) => {
  const [recherche, setRecherche] = useState("");
  const [enTete, setEnTete] = useState<ReadonlySet<string>>(() => new Set(checkedByMode[mode]));
  const coches = new Set(checkedByMode[mode]);

  const changerDeMode = (suivant: ModeSelection): void => {
    setEnTete(new Set(checkedByMode[suivant]));
    onModeChange(suivant);
  };

  const cle = normaliser(recherche);
  const visibles = items
    .filter((item) => cle === "" || normaliser(item.name).includes(cle))
    .sort((a, b) => Number(enTete.has(b.id)) - Number(enTete.has(a.id)));

  return (
    <div className={styles.pickList}>
      <span className={styles.label}>{label}</span>
      <SegmentedControl
        label={label}
        onChange={changerDeMode}
        options={[
          { value: "tous", label: allLabel },
          { value: "liste", label: selectedLabel },
        ]}
        value={mode}
      />
      {mode === "tous" && <span className={styles.except}>Except</span>}
      <div className={hasError ? styles.boxError : styles.box}>
        <label className={styles.search}>
          <Search aria-hidden="true" className={styles.searchIcon} size={16} />
          <input
            aria-label={`Search ${label.toLowerCase()}`}
            className={styles.query}
            onChange={(evenement) => {
              setRecherche(evenement.target.value);
            }}
            type="search"
            value={recherche}
          />
          <CountPill count={coches.size} />
        </label>
        <ul className={styles.rows}>
          {visibles.map((item) => (
            <PickRow
              checked={coches.has(item.id)}
              id={item.id}
              isDraft={item.isDraft}
              key={item.id}
              label={item.name}
              meta={item.meta}
              onToggle={onToggle}
            />
          ))}
        </ul>
      </div>
      {errorMessage !== null && <FieldError message={errorMessage} />}
    </div>
  );
};

/* Recherche par nom : sans casse ni accent (« cafe » trouve « Café »). */
function normaliser(texte: string): string {
  return texte.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase().trim();
}
