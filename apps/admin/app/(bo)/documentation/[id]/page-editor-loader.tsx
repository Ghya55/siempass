"use client";

import dynamic from "next/dynamic";
import type { FC } from "react";
import type { BlocDocumentation } from "@siempass/feature-documentation-editor/blocs";
import { useThemeDuDocument } from "./use-theme-du-document";
import styles from "./page-editor-loader.module.css";

/**
 * L'éditeur ne se rend que dans le navigateur : BlockNote (ProseMirror) lit le DOM à sa création,
 * et la documentation de la librairie demande de ne pas le rendre côté serveur.
 */
const DocumentationEditor = dynamic(
  () => import("@siempass/feature-documentation-editor/editor").then((module) => module.DocumentationEditor),
  {
    ssr: false,
    loading: () => {
      return <div aria-busy="true" className={styles.chargement} />;
    },
  },
);

export type PageEditorProps = {
  readonly blocsInitiaux: readonly BlocDocumentation[];
  readonly modifiable: boolean;
  readonly onChange: (blocs: readonly BlocDocumentation[]) => void;
};

/* L'éditeur suit le thème de la coque, clair ou sombre, en direct. */
export const PageEditor: FC<PageEditorProps> = ({ blocsInitiaux, modifiable, onChange }) => {
  const theme = useThemeDuDocument();

  return <DocumentationEditor blocsInitiaux={blocsInitiaux} modifiable={modifiable} onChange={onChange} theme={theme} />;
};
