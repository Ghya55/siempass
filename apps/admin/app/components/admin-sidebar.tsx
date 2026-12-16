"use client";

import { usePathname, useRouter } from "next/navigation";
import { Suspense, useState, type FC, type MouseEvent, type ReactNode } from "react";
import { DocumentationTree } from "@/app/(bo)/documentation/documentation-tree";
import { CHEMIN_CONNEXION, CHEMIN_LEADS } from "@/app/lib/chemins";
import { seDeconnecter } from "@/app/login/actions";
import { Calendar, Lightbulb, LogOut, MapPin, Mic, Receipt, Store, Ticket, type LucideIcon } from "lucide-react";
import { useCoque, useNaviguer } from "./coque-contexte";
import { NavItem } from "./nav-item";
import styles from "./admin-sidebar.module.css";

type Entree = {
  readonly chemin: string;
  readonly libelle: string;
  readonly icone: LucideIcon;
};

/* Les écrans du back-office, dans l'ordre de la barre du Figma (`AdminSidebar`, 287:721 ; CAT-1).
   « Passes » est le catalogue, « Sales » la liste des passes vendus (PASS-22). « Leads »
   (active=Leads, 464:801) vient juste avant « Collaborators », qui n'est pas encore codé : il est
   donc le dernier. */
const ENTREES: readonly Entree[] = [
  { chemin: "/partners", libelle: "Partners", icone: Store },
  { chemin: "/venues", libelle: "Venues", icone: MapPin },
  { chemin: "/events", libelle: "Events", icone: Calendar },
  { chemin: "/passes", libelle: "Passes", icone: Ticket },
  { chemin: "/sales", libelle: "Sales", icone: Receipt },
  { chemin: "/artists", libelle: "Artists", icone: Mic },
  { chemin: CHEMIN_LEADS, libelle: "Leads", icone: Lightbulb },
];

export type AdminSidebarProps = {
  /** L'adresse du compte connecté (`AdresseDuCompte`), derrière son `<Suspense>`. */
  compte: ReactNode;
};

/* Un appui qui ouvre ailleurs (nouvel onglet, nouvelle fenêtre) n'est pas une navigation d'ici. */
function ouvreAilleurs(evenement: MouseEvent): boolean {
  return evenement.button !== 0 || evenement.metaKey || evenement.ctrlKey || evenement.shiftKey || evenement.altKey;
}

/* Figma `AdminSidebar` (287:721) : menu latéral du back-office. La propriété `active` du Figma se
   déduit de l'adresse de la page. */
export const AdminSidebar: FC<AdminSidebarProps> = ({ compte }) => {
  const router = useRouter();
  /* Une sortie retenue par l'écran ouvert (modifications non enregistrées, VEN-26). */
  const { demanderSortie } = useCoque();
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
      {/* L'entrée active dépend de l'adresse, que la coque préchargée d'une route à paramètre ne
          connaît pas : elle contient le menu sans entrée active, l'adresse le complète. */}
      <Suspense fallback={<Entrees chemin={null} />}>
        <EntreesDeLAdresse />
      </Suspense>
      {/* DOC-3, DOC-24 : les entrées ci-dessus ne bougent pas ; Documentation s'ajoute dessous. */}
      {/* L'arbre lit l'adresse et se charge dans le navigateur : hors de la coque préchargée. */}
      <Suspense fallback={null}>
        <DocumentationTree demanderSortie={demanderSortie} />
      </Suspense>
      <div className={styles.spacer} />
      {/* `account` (336:945) : l'adresse du compte connecté, puis « Sign out ». */}
      <div className={styles.account}>
        {compte}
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

const EntreesDeLAdresse: FC = () => {
  const cheminAffiche = usePathname();
  /* Le chemin d'une navigation en cours : l'entrée visée devient active dès l'appui, sans
     attendre la page. */
  const { cheminVise } = useCoque();

  return <Entrees chemin={cheminVise ?? cheminAffiche} />;
};

/* Les écrans. `chemin` nul : aucune entrée active (coque préchargée d'une route à paramètre). */
const Entrees: FC<{ chemin: string | null }> = ({ chemin }) => {
  const { demanderSortie, annoncer } = useCoque();
  const naviguer = useNaviguer();

  return (
    <ul className={styles.nav}>
      {ENTREES.map((entree) => {
        /* Une sous-page (l'éditeur d'un lieu) garde son écran actif. */
        const actif = chemin !== null && (chemin === entree.chemin || chemin.startsWith(`${entree.chemin}/`));

        return (
          <li key={entree.chemin}>
            <NavItem
              active={actif}
              href={entree.chemin}
              icon={<entree.icone aria-hidden="true" size={18} />}
              label={entree.libelle}
              onClick={(evenement) => {
                if (ouvreAilleurs(evenement)) {
                  return;
                }
                if (demanderSortie === undefined) {
                  /* Le lien navigue lui-même : il reste à l'annoncer. */
                  annoncer(entree.chemin);
                  return;
                }
                evenement.preventDefault();
                demanderSortie(() => {
                  naviguer(entree.chemin);
                });
              }}
            />
          </li>
        );
      })}
    </ul>
  );
};
