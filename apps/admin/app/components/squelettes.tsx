import type { CSSProperties, FC } from "react";
import { AdminListPage, AdminScreen } from "./admin-screen";
import { Button } from "./button";
import { DeuxMisesEnPage } from "./deux-mises-en-page";
import { CHEMIN_LEADS } from "../lib/chemins";
import { MobileHeader } from "./mobile-header";
import { MobileScreen } from "./mobile-screen";
import { PageHeader } from "./page-header";
import { SidePanel } from "./side-panel";
import { TableCard } from "./table-card";
import styles from "./squelettes.module.css";

/* Ce qui s'affiche tout de suite pendant que les données d'un écran arrivent : en repli de
   `<Suspense>` dans chaque page, et affiché par la coque elle-même si la page tarde
   (`ContenuDePage`). Les deux usages montrent la même chose : pas de saut entre l'un et l'autre. */

const LARGEURS = ["62%", "48%", "71%", "55%", "66%", "44%", "58%", "69%"] as const;
const COLONNES = 4;

const largeur = (ligne: number, colonne: number): CSSProperties => ({
  width: LARGEURS[(ligne * 3 + colonne) % LARGEURS.length] ?? "60%",
});

export type ListPageSkeletonProps = {
  /** Le titre réel de l'écran (« Venues ») : il ne change pas quand les données arrivent. */
  title: string;
};

/** Une page de liste en chargement : le vrai titre, puis un tableau de lignes grises. */
export const ListPageSkeleton: FC<ListPageSkeletonProps> = ({ title }) => {
  return (
    <AdminScreen>
      <ListPageSkeletonContent title={title} />
    </AdminScreen>
  );
};

/* Le contenu d'une page de liste en chargement, sans l'écran qui la pose dans la coque. */
const ListPageSkeletonContent: FC<ListPageSkeletonProps> = ({ title }) => {
  return (
    <AdminListPage
      entete={
        <div aria-busy="true">
          <PageHeader subtitle={null} title={title} />
          <span aria-hidden="true" className={`${styles.barre} ${styles.sousTitre}`} />
        </div>
      }
    >
      <TableCard>
        <div aria-hidden="true" className={`${styles.ligne} ${styles.enTete}`}>
          {Array.from({ length: COLONNES }, (_, colonne) => (
            <span className={styles.cellule} key={colonne}>
              <span className={styles.barre} style={{ width: "40%" }} />
            </span>
          ))}
        </div>
        {Array.from({ length: 8 }, (_, ligne) => (
          <div aria-hidden="true" className={styles.ligne} key={ligne}>
            {Array.from({ length: COLONNES }, (_, colonne) => (
              <span className={styles.cellule} key={colonne}>
                <span className={styles.barre} style={largeur(ligne, colonne)} />
              </span>
            ))}
          </div>
        ))}
      </TableCard>
    </AdminListPage>
  );
};

/** Une page d'édition en chargement (article d'un lieu, page de Documentation). */
export const EditorPageSkeleton: FC = () => {
  return (
    <AdminScreen>
      <div aria-busy="true" className={styles.page}>
        <span aria-hidden="true" className={`${styles.barre} ${styles.titreDePage}`} />
        {Array.from({ length: 6 }, (_, ligne) => (
          <span aria-hidden="true" className={`${styles.barre} ${styles.paragraphe}`} key={ligne} style={largeur(ligne, 1)} />
        ))}
      </div>
    </AdminScreen>
  );
};

/* L'écran mobile de la liste Leads en chargement : le vrai en-tête, puis des lignes grises. */
const MobileScreenSkeletonContent: FC<{ title: string }> = ({ title }) => {
  return (
    <MobileScreen header={<MobileHeader kind="list" title={title} />} isBusy>
      {Array.from({ length: 6 }, (_, ligne) => (
        <div aria-hidden="true" className={styles.ligneMobile} key={ligne}>
          <span className={styles.rond} />
          <span className={styles.barre} style={largeur(ligne, 2)} />
        </div>
      ))}
    </MobileScreen>
  );
};

/** La page Leads en chargement (blocs 2 et 5) : le tableau au bureau, la liste au téléphone. */
export const LeadsPageSkeleton: FC = () => {
  return (
    <AdminScreen>
      <DeuxMisesEnPage
        bureau={<ListPageSkeletonContent title="Leads" />}
        telephone={<MobileScreenSkeletonContent title="Leads" />}
      />
    </AdminScreen>
  );
};

export type SidePanelSkeletonProps = {
  /** Le titre déjà connu (le nom du lead, lu dans le tableau). */
  title: string;
  onClose: () => void;
};

/** Un panneau de droite dont la fiche arrive : son titre, puis des champs gris. */
export const SidePanelSkeleton: FC<SidePanelSkeletonProps> = ({ title, onClose }) => {
  return (
    <SidePanel
      closeLabel="Close"
      onClose={onClose}
      onSubmit={() => undefined}
      primaryAction={<Button disabled label="Save" tone="primary" type="submit" />}
      title={title}
    >
      <FieldsSkeleton />
    </SidePanel>
  );
};

/** Des champs gris : le corps d'une fiche qui arrive (panneau du bureau, bottom sheet du téléphone). */
export const FieldsSkeleton: FC = () => {
  return (
    <div aria-busy="true" className={styles.champs}>
      {Array.from({ length: 4 }, (_, champ) => (
        <div className={styles.champ} key={champ}>
          <span aria-hidden="true" className={styles.barre} style={{ width: "30%" }} />
          <span aria-hidden="true" className={`${styles.barre} ${styles.saisie}`} />
        </div>
      ))}
    </div>
  );
};

/* Les titres des pages de liste, par chemin : la coque s'en sert pour le squelette d'une page qui
   n'est pas encore arrivée. L'ordre et les libellés sont ceux de la barre latérale. */
const TITRES_DES_LISTES: Readonly<Record<string, string>> = {
  "/partners": "Partners",
  "/venues": "Venues",
  "/events": "Events",
  "/passes": "Passes",
  "/sales": "Sales",
  "/artists": "Artists",
  "/documentation": "Documentation",
  "/documentation/trash": "Trash",
};

/** Le squelette de l'écran qui se trouve à ce chemin. */
export const RouteSkeleton: FC<{ chemin: string }> = ({ chemin }) => {
  if (chemin === CHEMIN_LEADS) {
    return <LeadsPageSkeleton />;
  }
  const titre = TITRES_DES_LISTES[chemin];

  return titre === undefined ? <EditorPageSkeleton /> : <ListPageSkeleton title={titre} />;
};
