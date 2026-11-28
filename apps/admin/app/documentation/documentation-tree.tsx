"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState, type FC, type KeyboardEvent, type MouseEvent, type ReactNode } from "react";
import { BookOpen, ChevronRight, Ellipsis, FileText, Folder, Plus, Trash2 } from "lucide-react";
import {
  CHEMIN_CORBEILLE,
  CHEMIN_DOCUMENTATION,
  cheminDeLaPage,
  contenuDuNiveau,
  destinationsPossibles,
  nomAffiche,
  NOM_DE_DOSSIER_PAR_DEFAUT,
  TITRE_PAR_DEFAUT,
  type Arbre,
  type Dossier,
  type ElementDeLArbre,
  type PageDeLArbre,
} from "./arbre";
import { ElementDeMenu, MenuFlottant } from "./menu-flottant";
import { useActionsDeLArbre, type ActionsDeLArbre, type DemanderSortie } from "./use-actions-arbre";
import {
  basculerDossier,
  basculerRacine,
  commencerRenommage,
  deplierVersLaPage,
  rechargerArbre,
  useArbre,
} from "./use-arbre";
import styles from "./documentation-tree.module.css";

const LIBELLE_RACINE = "Documentation" as const;

/** DOC-23 : texte exact. */
const MESSAGE_ECHEC_LECTURE = "Couldn't load pages. Reload to try again." as const;

export type DocumentationTreeProps = {
  /** Le mécanisme de la barre (VEN-26, DOC-17) : toute sortie lui est remise s'il est donné. */
  readonly demanderSortie: DemanderSortie;
};

/**
 * Le bas de la barre (blocs 1 à 3) : séparateur, « Documentation » qui se déplie, l'arbre des
 * dossiers et des pages, « Trash ».
 *
 * FIGMA-MANQUANT: rien de ce bloc n'est dessiné (décision de Ghya du 28/11, référence Notion).
 * Les lignes reprennent le gabarit des entrées de la barre, dans les couleurs de la coque.
 */
export const DocumentationTree: FC<DocumentationTreeProps> = ({ demanderSortie }) => {
  const etat = useArbre();
  const chemin = usePathname();
  const arbre = etat.chargement.statut === "pret" ? etat.chargement.arbre : null;
  const actions = useActionsDeLArbre(arbre, demanderSortie);
  const { pageOuverte } = actions;

  /* L'arbre est relu à chaque montage de la barre, donc à chaque écran : un ajout fait par
     l'autre associé apparaît au prochain changement d'écran. */
  useEffect(() => {
    void rechargerArbre();
  }, []);

  /* DOC-14 : une page ouverte par son adresse a ses dossiers dépliés, et de nouveau quand elle
     revient dans l'arbre (« Restore »). */
  const pageOuverteDansLArbre = pageOuverte !== null && arbre !== null && arbre.pages.some((page) => page.id === pageOuverte);
  useEffect(() => {
    if (pageOuverteDansLArbre && pageOuverte !== null) {
      deplierVersLaPage(pageOuverte);
    }
  }, [pageOuverteDansLArbre, pageOuverte]);

  const surDocumentation = chemin === CHEMIN_DOCUMENTATION;

  return (
    <div className={styles.section}>
      <hr className={styles.separateur} />
      <div className={styles.ligne}>
        <button
          aria-expanded={etat.racineDepliee}
          aria-label={etat.racineDepliee ? "Collapse Documentation" : "Expand Documentation"}
          className={styles.chevron}
          onClick={basculerRacine}
          type="button"
        >
          <ChevronRight aria-hidden="true" className={etat.racineDepliee ? styles.chevronOuvert : undefined} size={14} />
        </button>
        <LienDeLArbre
          actif={surDocumentation}
          chemin={CHEMIN_DOCUMENTATION}
          icone={<BookOpen aria-hidden="true" size={18} />}
          libelle={LIBELLE_RACINE}
          naviguer={actions.naviguer}
        />
        <MenuAjout actions={actions} dossierId={null} />
      </div>
      {etat.racineDepliee && (
        <div className={styles.arbre}>
          {actions.erreur !== null && (
            <p className={styles.message} role="alert">
              {/* Attend Ghya : la spec ne dit pas quoi afficher quand un geste de l'arbre échoue.
                  Le texte d'échec d'enregistrement du back-office en tient lieu. */}
              {actions.erreur}
            </p>
          )}
          {etat.chargement.statut === "erreur" && <p className={styles.message}>{MESSAGE_ECHEC_LECTURE}</p>}
          {arbre !== null && <Niveau actions={actions} arbre={arbre} parentId={null} profondeur={0} />}
          <LienDeLArbre
            actif={chemin === CHEMIN_CORBEILLE}
            chemin={CHEMIN_CORBEILLE}
            icone={<Trash2 aria-hidden="true" size={16} />}
            libelle="Trash"
            naviguer={actions.naviguer}
            profondeur={0}
          />
        </div>
      )}
    </div>
  );
};

type NiveauProps = {
  readonly arbre: Arbre;
  readonly parentId: string | null;
  readonly profondeur: number;
  readonly actions: ActionsDeLArbre;
};

/* Un niveau de l'arbre, dans l'ordre de DOC-5 ; un dossier déplié montre le sien en retrait. */
const Niveau: FC<NiveauProps> = ({ arbre, parentId, profondeur, actions }) => {
  const { dossiers, pages } = contenuDuNiveau(arbre, parentId);

  return (
    <ul className={styles.liste}>
      {dossiers.map((dossier) => (
        <LigneDossier actions={actions} arbre={arbre} dossier={dossier} key={dossier.id} profondeur={profondeur} />
      ))}
      {pages.map((page) => (
        <LignePage actions={actions} arbre={arbre} key={page.id} page={page} profondeur={profondeur} />
      ))}
    </ul>
  );
};

type LigneDossierProps = {
  readonly arbre: Arbre;
  readonly dossier: Dossier;
  readonly profondeur: number;
  readonly actions: ActionsDeLArbre;
};

const LigneDossier: FC<LigneDossierProps> = ({ arbre, dossier, profondeur, actions }) => {
  const { dossiersDeplies, enRenommage } = useArbre();
  const deplie = dossiersDeplies.has(dossier.id);
  const element: ElementDeLArbre = { genre: "dossier", id: dossier.id };
  const enSaisie = enRenommage?.genre === "dossier" && enRenommage.id === dossier.id;
  const contenu = contenuDuNiveau(arbre, dossier.id);
  const vide = contenu.dossiers.length === 0 && contenu.pages.length === 0;

  return (
    <li>
      <div className={styles.ligne} style={{ paddingInlineStart: retrait(profondeur) }}>
        <button
          aria-expanded={deplie}
          aria-label={deplie ? `Collapse ${dossier.nom}` : `Expand ${dossier.nom}`}
          className={styles.chevron}
          onClick={() => {
            basculerDossier(dossier.id);
          }}
          type="button"
        >
          <ChevronRight aria-hidden="true" className={deplie ? styles.chevronOuvert : undefined} size={14} />
        </button>
        {enSaisie ? (
          <ChampDeNom
            invite={NOM_DE_DOSSIER_PAR_DEFAUT}
            nomActuel={dossier.nom}
            onAnnuler={() => {
              commencerRenommage(null);
            }}
            onValider={(nom) => {
              /* DOC-20 : vidé, il reprend son nom précédent. */
              actions.renommerElement(element, nom.trim() === "" ? dossier.nom : nom);
            }}
          />
        ) : (
          <button
            className={styles.element}
            onClick={() => {
              basculerDossier(dossier.id);
            }}
            type="button"
          >
            <Folder aria-hidden="true" size={16} />
            <span className={styles.nom}>{dossier.nom}</span>
          </button>
        )}
        <MenuAjout actions={actions} dossierId={dossier.id} />
        <MenuElement actions={actions} arbre={arbre} element={element} />
      </div>
      {deplie &&
        (vide ? (
          <p className={styles.vide} style={{ paddingInlineStart: retrait(profondeur + 1) }}>
            Empty folder
          </p>
        ) : (
          <Niveau actions={actions} arbre={arbre} parentId={dossier.id} profondeur={profondeur + 1} />
        ))}
    </li>
  );
};

type LignePageProps = {
  readonly arbre: Arbre;
  readonly page: PageDeLArbre;
  readonly profondeur: number;
  readonly actions: ActionsDeLArbre;
};

const LignePage: FC<LignePageProps> = ({ arbre, page, profondeur, actions }) => {
  const { enRenommage } = useArbre();
  const element: ElementDeLArbre = { genre: "page", id: page.id };
  const enSaisie = enRenommage?.genre === "page" && enRenommage.id === page.id;

  return (
    <li>
      <div className={styles.ligne} style={{ paddingInlineStart: retrait(profondeur) }}>
        <span aria-hidden="true" className={styles.chevron} />
        {enSaisie ? (
          <ChampDeNom
            invite={TITRE_PAR_DEFAUT}
            nomActuel={page.titre}
            onAnnuler={() => {
              commencerRenommage(null);
            }}
            onValider={(titre) => {
              actions.renommerElement(element, titre);
            }}
          />
        ) : (
          <LienDeLArbre
            actif={actions.pageOuverte === page.id}
            chemin={cheminDeLaPage(page.id)}
            icone={<FileText aria-hidden="true" size={16} />}
            libelle={nomAffiche(page.titre)}
            naviguer={actions.naviguer}
            profondeur={null}
          />
        )}
        <MenuElement actions={actions} arbre={arbre} element={element} />
      </div>
    </li>
  );
};

type LienDeLArbreProps = {
  readonly chemin: string;
  readonly libelle: string;
  readonly icone: ReactNode;
  readonly actif: boolean;
  readonly naviguer: (vers: string) => void;
  /** Retrait propre au lien (« Trash ») ; nul : le lien est déjà dans une ligne en retrait. */
  readonly profondeur?: number | null;
};

const LienDeLArbre: FC<LienDeLArbreProps> = ({ chemin, libelle, icone, actif, naviguer, profondeur = null }) => {
  const suivre = (evenement: MouseEvent<HTMLAnchorElement>): void => {
    /* Un clic du milieu ou avec une touche garde le comportement du navigateur (nouvel onglet). */
    if (evenement.button !== 0 || evenement.metaKey || evenement.ctrlKey || evenement.shiftKey) {
      return;
    }
    evenement.preventDefault();
    naviguer(chemin);
  };

  return (
    <Link
      aria-current={actif ? "page" : undefined}
      className={actif ? styles.lienActif : styles.lien}
      href={chemin}
      onClick={suivre}
      style={profondeur === null ? undefined : { paddingInlineStart: `calc(${retrait(profondeur)} + 22px)` }}
    >
      {icone}
      <span className={styles.nom}>{libelle}</span>
    </Link>
  );
};

type MenuAjoutProps = {
  /** Nul : à la racine, « Documentation ». */
  readonly dossierId: string | null;
  readonly actions: ActionsDeLArbre;
};

/* « + » : « New page », « New folder », à cet endroit (bloc 2, DOC-4). */
const MenuAjout: FC<MenuAjoutProps> = ({ dossierId, actions }) => {
  const [ouvert, setOuvert] = useState(false);
  const fermer = useCallback(() => {
    setOuvert(false);
  }, []);

  return (
    <div className={ouvert ? styles.outilsOuverts : styles.outils}>
      <button
        aria-expanded={ouvert}
        aria-haspopup="menu"
        aria-label="Add a page or a folder"
        className={styles.outil}
        onClick={() => {
          setOuvert(!ouvert);
        }}
        type="button"
      >
        <Plus aria-hidden="true" size={14} />
      </button>
      {ouvert && (
        <MenuFlottant libelle="Add" onFermer={fermer}>
          <ElementDeMenu
            icone={<FileText aria-hidden="true" size={14} />}
            libelle="New page"
            onChoisir={() => {
              fermer();
              actions.nouvellePage(dossierId);
            }}
          />
          <ElementDeMenu
            icone={<Folder aria-hidden="true" size={14} />}
            libelle="New folder"
            onChoisir={() => {
              fermer();
              actions.nouveauDossier(dossierId);
            }}
          />
        </MenuFlottant>
      )}
    </div>
  );
};

type MenuElementProps = {
  readonly arbre: Arbre;
  readonly element: ElementDeLArbre;
  readonly actions: ActionsDeLArbre;
};

/* « ⋯ » : « Rename », « Duplicate », « Move to », « Delete » (bloc 2). « Move to » remplace la
   liste par les destinations de DOC-39. */
const MenuElement: FC<MenuElementProps> = ({ arbre, element, actions }) => {
  const [vue, setVue] = useState<"ferme" | "actions" | "destinations">("ferme");
  const fermer = useCallback(() => {
    setVue("ferme");
  }, []);

  return (
    <div className={vue === "ferme" ? styles.outils : styles.outilsOuverts}>
      <button
        aria-expanded={vue !== "ferme"}
        aria-haspopup="menu"
        aria-label="More actions"
        className={styles.outil}
        onClick={() => {
          setVue(vue === "ferme" ? "actions" : "ferme");
        }}
        type="button"
      >
        <Ellipsis aria-hidden="true" size={14} />
      </button>
      {vue === "actions" && (
        <MenuFlottant libelle="Actions" onFermer={fermer}>
          <ElementDeMenu
            libelle="Rename"
            onChoisir={() => {
              fermer();
              commencerRenommage(element);
            }}
          />
          <ElementDeMenu
            libelle="Duplicate"
            onChoisir={() => {
              fermer();
              actions.dupliquerElement(element);
            }}
          />
          <ElementDeMenu
            libelle="Move to"
            onChoisir={() => {
              setVue("destinations");
            }}
          />
          <ElementDeMenu
            libelle="Delete"
            onChoisir={() => {
              fermer();
              actions.supprimerElement(element);
            }}
          />
        </MenuFlottant>
      )}
      {vue === "destinations" && (
        <MenuFlottant libelle="Move to" onFermer={fermer}>
          {destinationsPossibles(arbre, element, LIBELLE_RACINE).map((destination) => (
            <ElementDeMenu
              icone={
                destination.dossierId === null ? (
                  <BookOpen aria-hidden="true" size={14} />
                ) : (
                  <Folder aria-hidden="true" size={14} />
                )
              }
              key={destination.dossierId ?? "racine"}
              libelle={destination.nom}
              onChoisir={() => {
                fermer();
                actions.deplacerElement(element, destination.dossierId);
              }}
              retrait={destination.profondeur}
            />
          ))}
        </MenuFlottant>
      )}
    </div>
  );
};

type ChampDeNomProps = {
  readonly nomActuel: string;
  /** L'invite d'un nom vide : « New folder » ou « Untitled ». */
  readonly invite: string;
  readonly onValider: (nom: string) => void;
  readonly onAnnuler: () => void;
};

/* DOC-8 : prérempli et sélectionné ; Entrée ou un clic ailleurs valide, Échap annule. */
const ChampDeNom: FC<ChampDeNomProps> = ({ nomActuel, invite, onValider, onAnnuler }) => {
  const [nom, setNom] = useState(nomActuel);
  const champRef = useRef<HTMLInputElement | null>(null);
  const annule = useRef(false);

  useEffect(() => {
    champRef.current?.focus();
    champRef.current?.select();
  }, []);

  const touche = (evenement: KeyboardEvent<HTMLInputElement>): void => {
    if (evenement.key === "Enter") {
      evenement.preventDefault();
      champRef.current?.blur();
    } else if (evenement.key === "Escape") {
      evenement.preventDefault();
      annule.current = true;
      onAnnuler();
    }
  };

  return (
    <input
      aria-label="Name"
      className={styles.champ}
      onBlur={() => {
        if (!annule.current) {
          onValider(nom);
        }
      }}
      onChange={(evenement) => {
        setNom(evenement.target.value);
      }}
      onKeyDown={touche}
      placeholder={invite}
      ref={champRef}
      value={nom}
    />
  );
};

/* Un niveau de plus : un cran de chevron. */
function retrait(profondeur: number): string {
  return `calc(${profondeur} * var(--space-sm))`;
}
