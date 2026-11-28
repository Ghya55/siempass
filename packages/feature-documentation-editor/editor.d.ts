/**
 * L'API publique de l'éditeur, telle que l'app la vérifie. L'implémentation
 * (`src/DocumentationEditor.tsx`) dépend des types de BlockNote, que les règles strictes du dépôt
 * refusent : l'app ne voit que cette déclaration. `src/declaration.check.ts` garantit que les deux
 * concordent.
 */
import type { FC } from "react";
import type { DocumentationEditorProps } from "./src/editor-api";

export type { DocumentationEditorProps } from "./src/editor-api";

export declare const DocumentationEditor: FC<DocumentationEditorProps>;
