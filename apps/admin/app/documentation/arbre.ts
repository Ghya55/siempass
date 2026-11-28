/**
 * L'arbre de Documentation (DOC-4, DOC-5, DOC-39) : ce que la barre affiche, et les calculs que
 * l'arbre et les actions serveur partagent. Aucune lecture ni écriture ici.
 */

export const CHEMIN_DOCUMENTATION = "/documentation" as const;
export const CHEMIN_CORBEILLE = "/documentation/trash" as const;

export function cheminDeLaPage(pageId: string): string {
  return `${CHEMIN_DOCUMENTATION}/${encodeURIComponent(pageId)}`;
}

/** DOC-20 : le nom affiché d'une page sans titre. */
export const TITRE_PAR_DEFAUT = "Untitled" as const;

/** DOC-8 : le nom d'un dossier à sa création. */
export const NOM_DE_DOSSIER_PAR_DEFAUT = "New folder" as const;

export type Dossier = {
  readonly id: string;
  readonly nom: string;
  /** Nul : à la racine, « Documentation ». */
  readonly parentId: string | null;
};

export type PageDeLArbre = {
  readonly id: string;
  readonly titre: string;
  readonly dossierId: string | null;
};

export type Arbre = {
  readonly dossiers: readonly Dossier[];
  readonly pages: readonly PageDeLArbre[];
};

export type GenreDElement = "dossier" | "page";

export type ElementDeLArbre = {
  readonly genre: GenreDElement;
  readonly id: string;
};

export function nomAffiche(titre: string): string {
  return titre.trim() === "" ? TITRE_PAR_DEFAUT : titre;
}

/* DOC-5 : de A à Z, sans tenir compte des majuscules ni des accents. */
const COMPARAISON = new Intl.Collator("en", { sensitivity: "base", numeric: true });

/** DOC-5 : à un niveau, les dossiers d'abord, puis les pages, chaque groupe par nom. */
export function contenuDuNiveau(arbre: Arbre, parentId: string | null): {
  readonly dossiers: readonly Dossier[];
  readonly pages: readonly PageDeLArbre[];
} {
  const dossiers = arbre.dossiers
    .filter((dossier) => dossier.parentId === parentId)
    .toSorted((a, b) => COMPARAISON.compare(a.nom, b.nom));
  const pages = arbre.pages
    .filter((page) => page.dossierId === parentId)
    .toSorted((a, b) => COMPARAISON.compare(nomAffiche(a.titre), nomAffiche(b.titre)));

  return { dossiers, pages };
}

/** Les dossiers qui contiennent un dossier, du parent direct à la racine. */
export function ancetres(dossiers: readonly Dossier[], dossierId: string | null): string[] {
  const parId = new Map(dossiers.map((dossier) => [dossier.id, dossier]));
  const chaine: string[] = [];
  let courant = dossierId === null ? undefined : parId.get(dossierId);

  /* `chaine.includes` : garde-fou contre une boucle, que la base refuse déjà. */
  while (courant !== undefined && !chaine.includes(courant.id)) {
    chaine.push(courant.id);
    courant = courant.parentId === null ? undefined : parId.get(courant.parentId);
  }

  return chaine;
}

/** Le dossier et tous ses sous-dossiers, à toute profondeur. */
export function brancheDuDossier(dossiers: readonly Dossier[], dossierId: string): Set<string> {
  const branche = new Set([dossierId]);
  let ajoute = true;

  while (ajoute) {
    ajoute = false;
    for (const dossier of dossiers) {
      if (dossier.parentId !== null && branche.has(dossier.parentId) && !branche.has(dossier.id)) {
        branche.add(dossier.id);
        ajoute = true;
      }
    }
  }

  return branche;
}

export type Destination = {
  /** Nul : « Documentation », la racine. */
  readonly dossierId: string | null;
  readonly nom: string;
  /** Profondeur dans l'arbre, pour le retrait de la liste. */
  readonly profondeur: number;
};

/**
 * DOC-39 : « Move to » propose la racine et les dossiers de l'arbre, sauf l'endroit actuel, le
 * dossier lui-même et ses sous-dossiers. Dans l'ordre de l'arbre.
 */
export function destinationsPossibles(arbre: Arbre, element: ElementDeLArbre, racine: string): Destination[] {
  const endroitActuel = endroitDe(arbre, element);
  const exclus = element.genre === "dossier" ? brancheDuDossier(arbre.dossiers, element.id) : new Set<string>();
  const destinations: Destination[] = [];

  const parcourir = (parentId: string | null, profondeur: number): void => {
    for (const dossier of contenuDuNiveau(arbre, parentId).dossiers) {
      if (exclus.has(dossier.id)) {
        continue;
      }
      if (dossier.id !== endroitActuel) {
        destinations.push({ dossierId: dossier.id, nom: dossier.nom, profondeur });
      }
      parcourir(dossier.id, profondeur + 1);
    }
  };

  if (endroitActuel !== null) {
    destinations.push({ dossierId: null, nom: racine, profondeur: 0 });
  }
  parcourir(null, endroitActuel === null ? 0 : 1);

  return destinations;
}

/** Le dossier où se trouve l'élément ; nul à la racine ou s'il n'est pas dans l'arbre. */
export function endroitDe(arbre: Arbre, element: ElementDeLArbre): string | null {
  if (element.genre === "dossier") {
    return arbre.dossiers.find((dossier) => dossier.id === element.id)?.parentId ?? null;
  }

  return arbre.pages.find((page) => page.id === element.id)?.dossierId ?? null;
}

/** DOC-44 : la page ouverte quitte-t-elle l'arbre avec cet élément ? */
export function contientLaPage(arbre: Arbre, element: ElementDeLArbre, pageId: string): boolean {
  if (element.genre === "page") {
    return element.id === pageId;
  }

  const page = arbre.pages.find((candidate) => candidate.id === pageId);

  return page?.dossierId != null && brancheDuDossier(arbre.dossiers, element.id).has(page.dossierId);
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Une adresse de page qui n'est pas un identifiant ne mène à rien (DOC-22). */
export function estUnIdentifiant(valeur: string): boolean {
  return UUID.test(valeur);
}
