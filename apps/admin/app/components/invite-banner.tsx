"use client";

import { useState, type FC } from "react";
import { Check } from "lucide-react";
import { Button } from "./button";
import styles from "./invite-banner.module.css";

export type InviteBannerProps = {
  link: string;
};

/* Figma `InviteBanner` (335:750) : confirmation d'invitation dans le panneau d'un partenaire. Le
   lien d'accès est affiché à l'écran (DEMO-25). `copied` du Figma n'est pas une prop : c'est
   l'état du bouton après son clic. */
export const InviteBanner: FC<InviteBannerProps> = ({ link }) => {
  const [copied, setCopied] = useState(false);

  const copier = (): void => {
    void navigator.clipboard.writeText(link).then(() => {
      setCopied(true);
    });
  };

  return (
    <section className={styles.inviteBanner}>
      <p className={styles.title}>
        <Check aria-hidden="true" size={18} />
        Invite sent
      </p>
      <p className={styles.text}>Access link to their page, no account or password needed:</p>
      <div className={styles.linkRow}>
        <span className={styles.linkBox} title={link}>
          {link}
        </span>
        <Button label={copied ? "Copied" : "Copy"} onClick={copier} size="sm" tone="secondary" />
      </div>
    </section>
  );
};
