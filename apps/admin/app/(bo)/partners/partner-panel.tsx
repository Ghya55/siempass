"use client";

import type { FC } from "react";
import { Button } from "@/app/components/button";
import { DetailItem } from "@/app/components/detail-item";
import { InviteBanner } from "@/app/components/invite-banner";
import { PanelSection } from "@/app/components/panel-section";
import { SidePanel } from "@/app/components/side-panel";
import { nomDuContact, type Partenaire } from "./partenaire";

export type PartnerPanelProps = {
  partenaire: Partenaire;
  lienAcces: string;
  onClose: () => void;
  onInvite: () => void;
  enCours: boolean;
};

/* Panneau du partenaire (339:1239, invitation envoyée 339:1563) : le contact en lecture seule,
   « Invite » en action principale du pied. Ni état ni lieu : ils vivent sur le lieu (VEN-36). */
export const PartnerPanel: FC<PartnerPanelProps> = ({ partenaire, lienAcces, onClose, onInvite, enCours }) => {
  return (
    <SidePanel
      closeLabel="Close"
      onClose={onClose}
      onSubmit={onInvite}
      /* « Invite » reste visible après l'envoi (DEMO-28). */
      primaryAction={<Button disabled={enCours} label="Invite" tone="primary" type="submit" />}
      title={nomDuContact(partenaire)}
    >
      {/* L'invitation est rendue d'après la donnée (`invitation_envoyee_le`), pas d'après un
          état d'écran : c'est la seule façon qu'elle survive au `router.refresh()`. */}
      {partenaire.invitation_envoyee_le !== null && <InviteBanner link={lienAcces} />}
      <PanelSection title="Contact">
        <DetailItem label="Name" value={nomDuContact(partenaire)} />
        <DetailItem label="Phone" value={partenaire.contact_telephone} />
        {/* FIGMA-MANQUANT: le Figma ne montre pas le cas d'un e-mail absent, qui est pourtant
            permis (champ facultatif). Tiret cadratin, comme le réseau vide d'un artiste (337:7123). */}
        <DetailItem label="Email" value={partenaire.contact_email ?? "—"} />
      </PanelSection>
    </SidePanel>
  );
};
