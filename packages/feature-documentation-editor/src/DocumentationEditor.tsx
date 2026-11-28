"use client";

import {
  BlockNoteSchema,
  createBulletListItemBlockSpec,
  createCheckListItemBlockSpec,
  createDividerBlockSpec,
  createHeadingBlockSpec,
  createNumberedListItemBlockSpec,
  createParagraphBlockSpec,
  createQuoteBlockSpec,
  defaultStyleSpecs,
  filterSuggestionItems,
  type PartialInlineContent,
} from "@blocknote/core";
import { SideMenuExtension } from "@blocknote/core/extensions";
import { BlockNoteView } from "@blocknote/mantine";
import {
  BasicTextStyleButton,
  blockTypeSelectItems,
  CreateLinkButton,
  DragHandleMenu,
  FormattingToolbar,
  FormattingToolbarController,
  getDefaultReactSlashMenuItems,
  RemoveBlockItem,
  SideMenu,
  SideMenuController,
  SuggestionMenuController,
  useBlockNoteEditor,
  useComponentsContext,
  useCreateBlockNote,
  useDictionary,
  useExtensionState,
  usePortalElement,
} from "@blocknote/react";
import "@blocknote/mantine/style.css";
import { useCallback, type FC } from "react";
import { assainirBlocs, type BlocDocumentation, type ContenuEnLigne, type TexteEnLigne } from "./blocs";
import type { DocumentationEditorProps } from "./editor-api";
import styles from "./DocumentationEditor.module.css";

/**
 * L'éditeur à blocs d'une page (blocs 5 à 8 de la spec), sur BlockNote (DOC-57). Chargé dans le
 * navigateur seulement : l'app le charge par `next/dynamic`, sans rendu serveur.
 *
 * Le schéma ne contient que les neuf types de DOC-33 et les cinq styles de DOC-37 (plus le lien,
 * contenu en ligne par défaut) : ce qui n'est pas dans le schéma ne peut ni s'insérer, ni se
 * coller (DOC-11). Libellés et comportement fin des menus : ceux de la librairie (DOC-58).
 */
const SCHEMA = BlockNoteSchema.create({
  blockSpecs: {
    paragraph: createParagraphBlockSpec(),
    heading: createHeadingBlockSpec({ levels: [1, 2, 3], allowToggleHeadings: false }),
    bulletListItem: createBulletListItemBlockSpec(),
    numberedListItem: createNumberedListItemBlockSpec(),
    checkListItem: createCheckListItemBlockSpec(),
    quote: createQuoteBlockSpec(),
    divider: createDividerBlockSpec(),
  },
  styleSpecs: {
    bold: defaultStyleSpecs.bold,
    italic: defaultStyleSpecs.italic,
    underline: defaultStyleSpecs.underline,
    strike: defaultStyleSpecs.strike,
    code: defaultStyleSpecs.code,
  },
});

type EditeurDocumentation = typeof SCHEMA.BlockNoteEditor;
type BlocDeLEditeur = typeof SCHEMA.Block;
type BlocPartiel = typeof SCHEMA.PartialBlock;
type ContenuDeLEditeur = PartialInlineContent<typeof SCHEMA.inlineContentSchema, typeof SCHEMA.styleSchema>;

export const DocumentationEditor: FC<DocumentationEditorProps> = ({ blocsInitiaux, modifiable, theme, onChange }) => {
  const editor = useCreateBlockNote({
    schema: SCHEMA,
    /* Une page neuve : BlockNote pose un bloc « Text » vide (bloc 5). */
    initialContent: blocsInitiaux.length === 0 ? undefined : blocsInitiaux.map(versLEditeur),
    /* DOC-12 : un lien s'ouvre dans un nouvel onglet. */
    links: { HTMLAttributes: { target: "_blank", rel: "noopener noreferrer" } },
    /* DOC-11 : sans bloc tableau, la librairie colle un tableau en un seul paragraphe, cellules
       collées. Il est réécrit avant : une ligne du tableau, un paragraphe. Le reste du collage est
       celui de la librairie (le schéma retire images et autres blocs). */
    pasteHandler: ({ event, editor: editeur, defaultPasteHandler }) => {
      const html = event.clipboardData?.getData("text/html") ?? "";
      if (!html.includes("<table")) {
        return defaultPasteHandler();
      }
      editeur.pasteHTML(tableauxEnLignes(html));
      return true;
    },
  });

  const changer = useCallback(() => {
    onChange(assainirBlocs(editor.document));
  }, [editor, onChange]);

  /* Bloc 7 : le menu « / » ne propose que les types du schéma ; on retire « Emoji », que la
     librairie ajoute toujours. */
  const optionsDuMenu = useCallback(
    async (recherche: string) => {
      const emoji = editor.dictionary.slash_menu.emoji.title;
      const options = getDefaultReactSlashMenuItems(editor).filter((option) => option.title !== emoji);
      return filterSuggestionItems(options, recherche);
    },
    [editor],
  );

  return (
    <div className={styles.editeur}>
      <BlockNoteView
        editable={modifiable}
        editor={editor}
        emojiPicker={false}
        filePanel={false}
        formattingToolbar={false}
        onChange={changer}
        sideMenu={false}
        slashMenu={false}
        tableHandles={false}
        theme={theme}
      >
        <SuggestionMenuController getItems={optionsDuMenu} triggerCharacter="/" />
        <FormattingToolbarController formattingToolbar={Bulle} />
        <SideMenuController
          sideMenu={(props) => {
            return <SideMenu {...props} dragHandleMenu={MenuDeLaPoignee} />;
          }}
        />
      </BlockNoteView>
    </div>
  );
};

/* DOC-37 : la bulle, réduite à ses six boutons. */
const Bulle: FC = () => {
  return (
    <FormattingToolbar>
      <BasicTextStyleButton basicTextStyle="bold" key="bold" />
      <BasicTextStyleButton basicTextStyle="italic" key="italic" />
      <BasicTextStyleButton basicTextStyle="underline" key="underline" />
      <BasicTextStyleButton basicTextStyle="strike" key="strike" />
      <BasicTextStyleButton basicTextStyle="code" key="code" />
      <CreateLinkButton key="link" />
    </FormattingToolbar>
  );
};

/* DOC-35 : « Delete » (celui de la librairie), « Duplicate », « Turn into ». La librairie n'a
   ni « Duplicate » ni « Turn into » dans ce menu : ils sont composés de ses propres éléments de
   menu et de ses commandes (`insertBlocks`, `updateBlock`). */
const MenuDeLaPoignee: FC = () => {
  const dictionnaire = useDictionary();

  return (
    <DragHandleMenu>
      <RemoveBlockItem>{dictionnaire.drag_handle.delete_menuitem}</RemoveBlockItem>
      <DupliquerLeBloc />
      <ChangerLeType />
    </DragHandleMenu>
  );
};

/* Le bloc à côté duquel la poignée est ouverte. L'état de l'extension n'est pas typé par le
   schéma : on n'en lit que l'identifiant, et l'éditeur rend le bloc typé. */
function useBlocDeLaPoignee(): { editor: EditeurDocumentation; bloc: BlocDeLEditeur | undefined } {
  const editor = useBlockNoteEditor(SCHEMA);
  const blocId = useExtensionState(SideMenuExtension, { editor, selector: (etat) => etat?.block.id });

  return { editor, bloc: blocId === undefined ? undefined : editor.getBlock(blocId) };
}

const DupliquerLeBloc: FC = () => {
  const Composants = useComponentsContext();
  const { editor, bloc } = useBlocDeLaPoignee();

  if (Composants === undefined || bloc === undefined) {
    return null;
  }

  return (
    <Composants.Generic.Menu.Item
      className="bn-menu-item"
      onClick={() => {
        editor.insertBlocks([copieSansIdentifiant(bloc)], bloc, "after");
      }}
    >
      Duplicate
    </Composants.Generic.Menu.Item>
  );
};

/* Les types de « Turn into » : ceux de la liste de types de la librairie (qui omet les blocs sans
   texte), puis « Divider ». */
const ChangerLeType: FC = () => {
  const Composants = useComponentsContext();
  const portail = usePortalElement();
  const { editor, bloc } = useBlocDeLaPoignee();

  if (Composants === undefined || bloc === undefined) {
    return null;
  }

  const types = blockTypeSelectItems(editor);
  const separateur = editor.dictionary.slash_menu.divider.title;
  const iconeDuSeparateur = getDefaultReactSlashMenuItems(editor).find((option) => option.title === separateur)?.icon;

  return (
    <Composants.Generic.Menu.Root portalElement={portail ?? null} position="right" sub>
      <Composants.Generic.Menu.Trigger sub>
        <Composants.Generic.Menu.Item className="bn-menu-item" subTrigger>
          Turn into
        </Composants.Generic.Menu.Item>
      </Composants.Generic.Menu.Trigger>
      <Composants.Generic.Menu.Dropdown className="bn-menu-dropdown" sub>
        {types.map((type) => (
          <Composants.Generic.Menu.Item
            className="bn-menu-item"
            icon={<type.icon size={16} />}
            key={`${type.type}-${type.name}`}
            onClick={() => {
              editor.updateBlock(bloc, blocDeType(type.type, type.props));
            }}
          >
            {type.name}
          </Composants.Generic.Menu.Item>
        ))}
        <Composants.Generic.Menu.Item
          className="bn-menu-item"
          icon={iconeDuSeparateur}
          onClick={() => {
            editor.updateBlock(bloc, { type: "divider" });
          }}
        >
          {separateur}
        </Composants.Generic.Menu.Item>
      </Composants.Generic.Menu.Dropdown>
    </Composants.Generic.Menu.Root>
  );
};

/** La mise à jour qui change le type d'un bloc ; le texte reste (DOC-35). */
function blocDeType(type: string, props: Record<string, boolean | number | string> | undefined): BlocPartiel {
  switch (type) {
    case "heading":
      return { type, props: { level: niveau(props?.level) } };
    case "paragraph":
    case "bulletListItem":
    case "numberedListItem":
    case "checkListItem":
    case "quote":
      return { type };
    default:
      return { type: "paragraph" };
  }
}

function niveau(valeur: unknown): 1 | 2 | 3 {
  return valeur === 2 || valeur === 3 ? valeur : 1;
}

/* « Duplicate » : la même chose, sans identifiant ; l'éditeur en attribue un neuf à chaque bloc. */
function copieSansIdentifiant(bloc: BlocDeLEditeur): BlocPartiel {
  return { ...bloc, id: undefined, children: bloc.children.map(copieSansIdentifiant) };
}

/* DOC-11 : chaque ligne d'un tableau devient un paragraphe, ses cellules séparées d'une espace ;
   leur mise en forme (gras, liens) reste. Les tableaux imbriqués d'abord. */
function tableauxEnLignes(html: string): string {
  const analyse = new DOMParser().parseFromString(html, "text/html");

  for (const tableau of [...analyse.querySelectorAll("table")].reverse()) {
    const lignes = [...tableau.querySelectorAll("tr")].map((ligne) => {
      const paragraphe = analyse.createElement("p");
      [...ligne.querySelectorAll(":scope > td, :scope > th")].forEach((cellule, rang) => {
        if (rang > 0) {
          paragraphe.append(" ");
        }
        paragraphe.append(...cellule.childNodes);
      });
      return paragraphe;
    });
    tableau.replaceWith(...lignes);
  }

  return analyse.body.innerHTML;
}

/* Nos blocs vers ceux de l'éditeur : mêmes champs, l'éditeur complète les réglages par défaut. */
function versLEditeur(bloc: BlocDocumentation): BlocPartiel {
  const children = bloc.children.map(versLEditeur);

  switch (bloc.type) {
    case "divider":
      return { id: bloc.id, type: bloc.type, children };
    case "heading":
      return { id: bloc.id, type: bloc.type, props: { level: bloc.props.level }, content: versLeTexte(bloc.content), children };
    case "checkListItem":
      return { id: bloc.id, type: bloc.type, props: { checked: bloc.props.checked }, content: versLeTexte(bloc.content), children };
    default:
      return { id: bloc.id, type: bloc.type, content: versLeTexte(bloc.content), children };
  }
}

function versLeTexte(contenu: readonly ContenuEnLigne[]): ContenuDeLEditeur {
  return contenu.map((element) => {
    return element.type === "link"
      ? { type: "link" as const, href: element.href, content: element.content.map(versUnTexte) }
      : versUnTexte(element);
  });
}

function versUnTexte(texte: TexteEnLigne): { type: "text"; text: string; styles: Record<string, true> } {
  return { type: "text", text: texte.text, styles: { ...texte.styles } };
}
