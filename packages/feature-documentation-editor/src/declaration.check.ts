/* Vérifié par `tsc` du paquet : l'implémentation a exactement le type que déclare `editor.d.ts`.
   Une signature qui dérive casse le typecheck ici. */
import type { DocumentationEditor as Declare } from "../editor";
import { DocumentationEditor as Implemente } from "./DocumentationEditor";

export const concordance: typeof Declare = Implemente;
