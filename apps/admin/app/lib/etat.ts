import type { EtatPartenaire } from "@siempass/db";
import type { StatusPillProps } from "../components/status-pill";

/* La pastille d'un état de publication : « Draft » en neutre, « Live » en succès (305:1630).
   Libellés anglais du Figma ; la colonne `etat` reste en français. */
export const PASTILLE_DE_L_ETAT: Record<EtatPartenaire, StatusPillProps> = {
  brouillon: { tone: "neutral", label: "Draft" },
  "en ligne": { tone: "success", label: "Live" },
};
