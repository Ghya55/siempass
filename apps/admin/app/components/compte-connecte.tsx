import type { FC } from "react";
import { lireCompteConnecte } from "../lib/compte";
import headerStyles from "./admin-header.module.css";
import sidebarStyles from "./admin-sidebar.module.css";

/* Les deux endroits où la coque montre le compte connecté. Composants serveur asynchrones, à
   placer derrière `<Suspense>` : ils lisent la session, que la coque préchargée ne peut contenir. */

/** L'adresse du compte, en bas de la barre latérale. Rien si la session s'est éteinte entre-temps. */
export const AdresseDuCompte: FC = async () => {
  const { adresse } = await lireCompteConnecte();

  return adresse === "" ? null : (
    <span className={sidebarStyles.email} title={adresse}>
      {adresse}
    </span>
  );
};

/** `avatar` (263:116) : l'initiale du prénom ; sans prénom, celle de l'adresse. */
export const AvatarDuCompte: FC = async () => {
  const { adresse, prenom } = await lireCompteConnecte();

  return (
    <span className={headerStyles.avatar} title={adresse === "" ? undefined : adresse}>
      {initialeDuCompte(prenom, adresse)}
    </span>
  );
};

/** Le rond de l'avatar, vide, le temps que le compte arrive : l'en-tête ne bouge pas. */
export const AvatarEnAttente: FC = () => {
  return <span aria-hidden="true" className={headerStyles.avatar} />;
};

/* L'initiale du prénom ; sans prénom, celle de l'adresse ; sans session, rien d'affirmé. */
function initialeDuCompte(prenom: string | null, adresse: string): string {
  const source = prenom !== null && prenom.trim() !== "" ? prenom.trim() : adresse.trim();

  return source === "" ? "?" : source.slice(0, 1).toUpperCase();
}
