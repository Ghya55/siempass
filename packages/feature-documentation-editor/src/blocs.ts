/**
 * Le corps d'une page (DOC-32, DOC-33, DOC-37) : la suite de blocs, au format JSON de l'éditeur
 * (BlockNote, DOC-57), réduite à ce que la spec permet.
 *
 * `assainirBlocs` est la frontière : tout ce qui entre (enregistrement, lecture en base, sortie de
 * l'éditeur) y passe, et seul ce que DOC-33 et DOC-37 autorisent en ressort (DOC-11, § Détails
 * techniques). Pas de HTML stocké ni rendu : le JSON est relu par l'éditeur, aucun script ne
 * peut s'y glisser ; un lien dont le protocole n'est ni web ni e-mail perd son lien.
 */

/** Les styles de la bulle (DOC-37), hors lien qui est un élément à part. */
export const STYLES_DE_TEXTE = ["bold", "italic", "underline", "strike", "code"] as const;

export type StyleDeTexte = (typeof STYLES_DE_TEXTE)[number];

export type StylesDeTexte = Partial<Record<StyleDeTexte, true>>;

export type TexteEnLigne = {
  readonly type: "text";
  readonly text: string;
  readonly styles: StylesDeTexte;
};

export type LienEnLigne = {
  readonly type: "link";
  readonly href: string;
  readonly content: readonly TexteEnLigne[];
};

export type ContenuEnLigne = TexteEnLigne | LienEnLigne;

/** Les niveaux de titre de DOC-33 : « Heading 1 » à « Heading 3 ». */
export const NIVEAUX_DE_TITRE = [1, 2, 3] as const;

export type NiveauDeTitre = (typeof NIVEAUX_DE_TITRE)[number];

/** Les blocs de texte sans réglage : « Text », « Bulleted list », « Numbered list », « Quote ». */
const TYPES_DE_TEXTE = ["paragraph", "bulletListItem", "numberedListItem", "quote"] as const;

type TypeDeTexte = (typeof TYPES_DE_TEXTE)[number];

type BlocCommun = {
  readonly id: string;
  /** Un bloc décalé (Tab) sous un autre, comme dans l'éditeur. */
  readonly children: readonly BlocDocumentation[];
};

export type BlocDocumentation =
  | (BlocCommun & { readonly type: TypeDeTexte; readonly props: Record<never, never>; readonly content: readonly ContenuEnLigne[] })
  | (BlocCommun & { readonly type: "heading"; readonly props: { readonly level: NiveauDeTitre }; readonly content: readonly ContenuEnLigne[] })
  | (BlocCommun & { readonly type: "checkListItem"; readonly props: { readonly checked: boolean }; readonly content: readonly ContenuEnLigne[] })
  | (BlocCommun & { readonly type: "divider"; readonly props: Record<never, never> });

export type ContenuDePage = {
  readonly titre: string;
  readonly blocs: readonly BlocDocumentation[];
};

/** Protocoles qu'un lien garde ; tout autre (`javascript:`, `data:`…) le défait. */
const PROTOCOLES_DE_LIEN = ["http:", "https:", "mailto:"] as const;

const AVEC_PROTOCOLE = /^[a-z][a-z0-9+.-]*:/i;

/**
 * DOC-12 : un lien saisi sans protocole reçoit `https://`. Rend `undefined` pour un lien vide ou
 * dont le protocole n'est pas permis.
 */
export function normaliserLien(saisie: string): string | undefined {
  const lien = saisie.trim();

  if (lien === "") {
    return undefined;
  }

  const complet = AVEC_PROTOCOLE.test(lien) ? lien : `https://${lien}`;

  try {
    const url = new URL(complet);
    return PROTOCOLES_DE_LIEN.some((protocole) => protocole === url.protocol) ? url.href : undefined;
  } catch {
    /* `new URL` ne connaît que l'exception pour dire « pas une adresse » : c'est la réponse. */
    return undefined;
  }
}

/** Les blocs d'une valeur venue d'ailleurs (base, éditeur, action serveur). Jamais d'exception. */
export function assainirBlocs(valeur: unknown): BlocDocumentation[] {
  if (!Array.isArray(valeur)) {
    return [];
  }

  return valeur.flatMap((bloc: unknown) => {
    const propre = assainirBloc(bloc);
    return propre === undefined ? [] : [propre];
  });
}

function assainirBloc(valeur: unknown): BlocDocumentation | undefined {
  if (!estUnObjet(valeur) || typeof valeur.type !== "string") {
    return undefined;
  }

  const id = typeof valeur.id === "string" && valeur.id !== "" ? valeur.id : crypto.randomUUID();
  const children = assainirBlocs(valeur.children);
  const props = estUnObjet(valeur.props) ? valeur.props : {};
  const type = valeur.type;

  if (type === "divider") {
    return { id, type, props: {}, children };
  }

  const content = assainirContenu(valeur.content);

  if (type === "heading") {
    return { id, type, props: { level: niveauDeTitre(props.level) }, content, children };
  }

  if (type === "checkListItem") {
    return { id, type, props: { checked: props.checked === true }, content, children };
  }

  if (estUnTypeDeTexte(type)) {
    return { id, type, props: {}, content, children };
  }

  /* Un type hors DOC-33 (tableau, image, code…) ne passe pas. */
  return undefined;
}

function assainirContenu(valeur: unknown): ContenuEnLigne[] {
  if (typeof valeur === "string") {
    return [{ type: "text", text: valeur, styles: {} }];
  }

  if (!Array.isArray(valeur)) {
    return [];
  }

  return valeur.flatMap((element: unknown): ContenuEnLigne[] => {
    if (!estUnObjet(element)) {
      return [];
    }

    if (element.type === "link") {
      const textes = assainirTextes(element.content);
      const href = typeof element.href === "string" ? normaliserLien(element.href) : undefined;
      /* Un lien refusé garde son texte, sans le lien. */
      return href === undefined ? textes : [{ type: "link", href, content: textes }];
    }

    const texte = assainirTexte(element);
    return texte === undefined ? [] : [texte];
  });
}

function assainirTextes(valeur: unknown): TexteEnLigne[] {
  if (typeof valeur === "string") {
    return [{ type: "text", text: valeur, styles: {} }];
  }

  if (!Array.isArray(valeur)) {
    return [];
  }

  return valeur.flatMap((element: unknown) => {
    const texte = assainirTexte(element);
    return texte === undefined ? [] : [texte];
  });
}

function assainirTexte(valeur: unknown): TexteEnLigne | undefined {
  if (!estUnObjet(valeur) || valeur.type !== "text" || typeof valeur.text !== "string") {
    return undefined;
  }

  const styles: StylesDeTexte = {};
  const source = estUnObjet(valeur.styles) ? valeur.styles : {};

  for (const style of STYLES_DE_TEXTE) {
    if (source[style] === true) {
      styles[style] = true;
    }
  }

  return { type: "text", text: valeur.text, styles };
}

function niveauDeTitre(valeur: unknown): NiveauDeTitre {
  return NIVEAUX_DE_TITRE.find((niveau) => niveau === valeur) ?? 1;
}

function estUnTypeDeTexte(type: string): type is TypeDeTexte {
  return TYPES_DE_TEXTE.some((candidat) => candidat === type);
}

function estUnObjet(valeur: unknown): valeur is Record<string, unknown> {
  return typeof valeur === "object" && valeur !== null && !Array.isArray(valeur);
}

/** Empreinte d'un contenu : deux empreintes égales, rien à enregistrer (DOC-13). */
export function empreinteDuContenu(contenu: ContenuDePage): string {
  return JSON.stringify(contenu);
}

/** Une valeur JSON, telle qu'une colonne `jsonb` la reçoit. */
export type ValeurJson = string | number | boolean | null | ValeurJson[] | { [cle: string]: ValeurJson | undefined };

/** Les blocs, en JSON pour la colonne `doc_pages.blocs` : mêmes champs, copiés un à un. */
export function blocsEnJson(blocs: readonly BlocDocumentation[]): ValeurJson[] {
  return blocs.map(blocEnJson);
}

function blocEnJson(bloc: BlocDocumentation): ValeurJson {
  const commun = { id: bloc.id, type: bloc.type, children: blocsEnJson(bloc.children) };

  switch (bloc.type) {
    case "divider":
      return { ...commun, props: {} };
    case "heading":
      return { ...commun, props: { level: bloc.props.level }, content: contenuEnJson(bloc.content) };
    case "checkListItem":
      return { ...commun, props: { checked: bloc.props.checked }, content: contenuEnJson(bloc.content) };
    default:
      return { ...commun, props: {}, content: contenuEnJson(bloc.content) };
  }
}

function contenuEnJson(contenu: readonly ContenuEnLigne[]): ValeurJson[] {
  return contenu.map((element) => {
    return element.type === "link"
      ? { type: "link", href: element.href, content: element.content.map(texteEnJson) }
      : texteEnJson(element);
  });
}

function texteEnJson(texte: TexteEnLigne): ValeurJson {
  return { type: "text", text: texte.text, styles: { ...texte.styles } };
}
