"use client";

import type { FC } from "react";
import { MapPin, Tag, Users, type LucideIcon } from "lucide-react";
import type { TypeLead } from "@siempass/db";
import styles from "./lead-type-picker.module.css";

export type LeadTypePickerProps = {
  selected: TypeLead;
  onChange: (type: TypeLead) => void;
  /* Nom du groupe de boutons radio. */
  name: string;
};

type Option = { readonly value: TypeLead; readonly label: string; readonly icon: LucideIcon };

/* Ordre et icônes du Figma : `icon/map-pin`, `icon/users`, `icon/tag`. */
const OPTIONS: readonly Option[] = [
  { value: "venue", label: "Venue", icon: MapPin },
  { value: "person", label: "Person", icon: Users },
  { value: "other", label: "Other", icon: Tag },
];

/* Figma `LeadTypePicker` (461:622) : le type d'un lead (LEAD-2), un seul, toujours rempli. Un
   toucher change de type, il ne désélectionne jamais. Ce sont des boutons radio natifs, cachés
   sous leurs étiquettes : le clavier (flèches) et les lecteurs d'écran les comprennent. */
export const LeadTypePicker: FC<LeadTypePickerProps> = ({ selected, onChange, name }) => {
  return (
    <fieldset className={styles.leadTypePicker}>
      <legend className={styles.label}>Type</legend>
      <div className={styles.options}>
        {OPTIONS.map(({ value, label, icon: Icone }) => (
          <label className={value === selected ? styles.optionSelected : styles.option} key={value}>
            <input
              checked={value === selected}
              className={styles.radio}
              name={name}
              onChange={() => {
                onChange(value);
              }}
              type="radio"
              value={value}
            />
            <Icone aria-hidden="true" className={styles.icon} size={16} />
            {label}
          </label>
        ))}
      </div>
    </fieldset>
  );
};
