"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, type FC } from "react";
import { DocumentationTree } from "../documentation/documentation-tree";
import { CHEMIN_CONNEXION } from "../lib/chemins";
import { seDeconnecter } from "../login/actions";
import { Calendar, LogOut, MapPin, Mic, Receipt, Store, Ticket, type LucideIcon } from "lucide-react";
import styles from "./admin-sidebar.module.css";

type Entree = {
  readonly chemin: string;
  readonly libelle: string;
  readonly icone: LucideIcon;
};

/* Les écrans du back-office, dans l'ordre de la barre du Figma (`sidebar`, 263:84 ; CAT-1).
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

/* Navigation du back-office. */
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
              <Link
                aria-current={actif ? "page" : undefined}
                className={actif ? styles.navItemActif : styles.navItem}
                href={entree.chemin}
                onClick={(evenement) => {
                  if (demanderSortie !== undefined) {
                    evenement.preventDefault();
                    demanderSortie(() => {
                      router.push(entree.chemin);
                    });
                  }
                }}
              >
                <entree.icone aria-hidden="true" size={18} />
                {entree.libelle}
              </Link>
            </li>
          );
        })}
      </ul>
      {/* DOC-3, DOC-24 : les six entrées ci-dessus ne bougent pas ; Documentation s'ajoute dessous. */}
      <DocumentationTree demanderSortie={demanderSortie} />
      <div className={styles.spacer} />
      <div className={styles.compte}>
        {/* FIGMA-MANQUANT: la coque « BO v3 » (263:84) ne dessine ni l'adresse du compte ni la
            déconnexion ; l'avatar y est passé dans l'en-tête. Les deux restent ici, en bas de la
            barre, dans les couleurs de la coque : sans « Sign out », on ne peut pas tester deux
            comptes. Attend Alex. */}
        {adresse !== "" && (
          <span className={styles.adresse} title={adresse}>
            {adresse}
          </span>
        )}
        <button
          className={styles.sortie}
          disabled={enCours}
          onClick={() => {
            if (demanderSortie === undefined) {
              void deconnecter();
              return;
            }
            demanderSortie(() => {
              void deconnecter();
            });
          }}
          type="button"
        >
          <LogOut aria-hidden="true" size={18} />
          Sign out
        </button>
      </div>
    </nav>
  );
};
