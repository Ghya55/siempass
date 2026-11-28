"use client";

import { usePathname, useRouter } from "next/navigation";
import { useState, type FC } from "react";
import { DocumentationTree } from "../documentation/documentation-tree";
import { CHEMIN_CONNEXION } from "../lib/chemins";
import { seDeconnecter } from "../login/actions";
import { Calendar, LogOut, MapPin, Mic, Receipt, Store, Ticket, type LucideIcon } from "lucide-react";
import { NavItem } from "./nav-item";
import styles from "./admin-sidebar.module.css";

type Entree = {
  readonly chemin: string;
  readonly libelle: string;
  readonly icone: LucideIcon;
};

/* Les écrans du back-office, dans l'ordre de la barre du Figma (`AdminSidebar`, 287:721 ; CAT-1).
   « Passes » est le catalogue, « Sales » la liste des passes vendus (PASS-22). */
const ENTREES: readonly Entree[] = [
  { chemin: "/partners", libelle: "Partners", icone: Store },
  { chemin: "/venues", libelle: "Venues", icone: MapPin },
  { chemin: "/events", libelle: "Events", icone: Calendar },
  { chemin: "/passes", libelle: "Passes", icone: Ticket },
  { chemin: "/sales", libelle: "Sales", icone: Receipt },
  { chemin: "/artists", libelle: "Artists", icone: Mic },
];

export type AdminSidebarProps = {
  /** Adresse du compte connecté. Vide seulement si la session s'est éteinte entre-temps. */
  adresse: string;
  /**
   * Donné par un écran qui a des modifications non enregistrées (l'éditeur d'un lieu, VEN-26) :
   * une sortie par la barre (lien ou « Sign out ») lui est remise au lieu d'avoir lieu, et c'est
   * lui qui la confirme. Absent : la barre navigue sans rien demander.
   */
  demanderSortie?: ((sortir: () => void) => void) | undefined;
};

/* Figma `AdminSidebar` (287:721) : menu latéral du back-office. La propriété `active` du Figma se
   déduit de l'adresse de la page. */
export const AdminSidebar: FC<AdminSidebarProps> = ({ adresse, demanderSortie }) => {
  const router = useRouter();
  const chemin = usePathname();
  const [enCours, setEnCours] = useState(false);

  const deconnecter = async (): Promise<void> => {
    setEnCours(true);
    await seDeconnecter();
    router.replace(CHEMIN_CONNEXION);
    router.refresh();
  };

  return (
    <nav className={styles.sidebar}>
      <div className={styles.brand}>
        <span className={styles.marque}>SiemPass</span>
        <span className={styles.sousTitre}>Back-office</span>
      </div>
      <ul className={styles.nav}>
        {ENTREES.map((entree) => {
          /* Une sous-page (l'éditeur d'un lieu) garde son écran actif. */
          const actif = chemin === entree.chemin || chemin.startsWith(`${entree.chemin}/`);

          return (
            <li key={entree.chemin}>
              <NavItem
                active={actif}
                href={entree.chemin}
                icon={<entree.icone aria-hidden="true" size={18} />}
                label={entree.libelle}
                onClick={(evenement) => {
                  if (demanderSortie !== undefined) {
                    evenement.preventDefault();
                    demanderSortie(() => {
                      router.push(entree.chemin);
                    });
                  }
                }}
              />
            </li>
          );
        })}
      </ul>
      {/* DOC-3, DOC-24 : les six entrées ci-dessus ne bougent pas ; Documentation s'ajoute dessous. */}
      <DocumentationTree demanderSortie={demanderSortie} />
      <div className={styles.spacer} />
      {/* `account` (336:945) : l'adresse du compte connecté, puis « Sign out ». */}
      <div className={styles.account}>
        {adresse !== "" && (
          <span className={styles.email} title={adresse}>
            {adresse}
          </span>
        )}
        <NavItem
          disabled={enCours}
          icon={<LogOut aria-hidden="true" size={18} />}
          label="Sign out"
          onClick={() => {
            if (demanderSortie === undefined) {
              void deconnecter();
              return;
            }
            demanderSortie(() => {
              void deconnecter();
            });
          }}
        />
      </div>
    </nav>
  );
};
