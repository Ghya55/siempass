import type { EtatPartenaire } from "@siempass/db";
import type { StatusPillProps } from "@/app/components/status-pill";

/* La pastille d'un état de publication : « Draft » en neutre, « Live » en succès (305:1630).
   Libellés anglais du Figma ; la colonne `etat` reste en français. */
export const PASTILLE_DE_L_ETAT: Record<EtatPartenaire, StatusPillProps> = {
  brouillon: { tone: "neutral", label: "Draft" },
  "en ligne": { tone: "success", label: "Live" },
};

/* L'état affiché d'un pass du catalogue. « termine » : un pass en ligne dont la date fixe est
   passée (CAT-20). Ce n'est pas un état en base, il se déduit de la date. */
export type EtatAffiche = EtatPartenaire | "termine";

/* « Ended » en avertissement (235:441). */
export const PASTILLE_DE_L_ETAT_AFFICHE: Record<EtatAffiche, StatusPillProps> = {
  ...PASTILLE_DE_L_ETAT,
  termine: { tone: "warning", label: "Ended" },
};
