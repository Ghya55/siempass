import type { BlocDocumentation } from "./blocs";

/** Ce que l'éditeur reçoit de l'app. Partagé par `editor.d.ts` et l'implémentation. */
export type DocumentationEditorProps = {
  readonly blocsInitiaux: readonly BlocDocumentation[];
  readonly modifiable: boolean;
  /** Le thème du back-office : l'éditeur et ses menus basculent avec la coque. */
  readonly theme: "light" | "dark";
  /** Chaque modification, assainie (DOC-13). */
  readonly onChange: (blocs: readonly BlocDocumentation[]) => void;
};
