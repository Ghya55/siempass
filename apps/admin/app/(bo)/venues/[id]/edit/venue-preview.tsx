import { memo, type FC } from "react";
import { VenuePage, type VenuePageData } from "@siempass/feature-venue-page";
import { SiteHeader } from "@siempass/site-header";
import { PreviewFrame } from "./preview-frame";

export type VenuePreviewProps = {
  readonly venue: VenuePageData;
};

/**
 * La colonne de droite de l'éditeur : la fiche publique entière dans le téléphone de
 * `PreviewFrame`. La fiche est `VenuePage` et l'en-tête `SiteHeader`, les composants mêmes du site
 * (VEN-12) ; elle reçoit à chaque frappe les blocs et la photo de l'éditeur (VEN-30).
 *
 * L'en-tête est `inert` : la preview ne navigue pas, son retour mènerait à l'accueil du
 * back-office.
 */
export const VenuePreview: FC<VenuePreviewProps> = memo(function VenuePreview({ venue }) {
  return (
    <PreviewFrame>
      <VenuePage
        venue={venue}
        header={
          <div inert>
            <SiteHeader hasBack />
          </div>
        }
      />
    </PreviewFrame>
  );
});
