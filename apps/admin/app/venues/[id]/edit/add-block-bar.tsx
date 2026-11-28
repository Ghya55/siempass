"use client";

import { memo, type FC } from "react";
import { Plus } from "lucide-react";
import { Button } from "../../../components/button";
import { usePhotoPicker } from "./use-photo-picker";
import styles from "./add-block-bar.module.css";

const PLUS_SIZE = 16 as const;

export type AddBlockBarProps = {
  readonly onAddParagraph: () => void;
  readonly onAddPhoto: (file: File) => void;
};

/**
 * Figma `AddBlockBar` (300:690) : « Add paragraph » et « Add photo », toujours sous le dernier
 * bloc, alignés sur le contenu des blocs.
 */
export const AddBlockBar: FC<AddBlockBarProps> = memo(function AddBlockBar({ onAddParagraph, onAddPhoto }) {
  const picker = usePhotoPicker(onAddPhoto);

  return (
    <div className={styles.addBlockBar}>
      <input {...picker.inputProps} />
      <Button
        icon={<Plus aria-hidden="true" size={PLUS_SIZE} />}
        label="Add paragraph"
        tone="secondary"
        onClick={onAddParagraph}
      />
      <Button icon={<Plus aria-hidden="true" size={PLUS_SIZE} />} label="Add photo" tone="secondary" onClick={picker.open} />
    </div>
  );
});
