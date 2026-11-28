"use client";

import type { FC } from "react";
import { FilePlus, FolderPlus } from "lucide-react";
import { AdminShell } from "../components/admin-shell";
import { Button } from "../components/button";
import { useActionsDeLArbre } from "./use-actions-arbre";
import { useArbre } from "./use-arbre";
import styles from "./documentation.module.css";

export type DocumentationHomeScreenProps = {
  readonly adresseConnectee: string;
  readonly prenomConnecte: string | null;
};

/** DOC-23 : texte exact. */
const MESSAGE_ECHEC_LECTURE = "Couldn't load pages. Reload to try again." as const;

/**
 * La page Documentation, aucune page ouverte (bloc 4). L'arbre vient du magasin de la barre : le
 * message dépend de ce qu'il contient.
 *
 * FIGMA-MANQUANT: écran non dessiné (décision du 28/11) ; en-tête et boutons des pages de liste.
 */
export const DocumentationHomeScreen: FC<DocumentationHomeScreenProps> = ({ adresseConnectee, prenomConnecte }) => {
  const { chargement } = useArbre();
  const actions = useActionsDeLArbre(chargement.statut === "pret" ? chargement.arbre : null, undefined);
  const vide =
    chargement.statut === "pret" && chargement.arbre.dossiers.length === 0 && chargement.arbre.pages.length === 0;

  return (
    <AdminShell adresse={adresseConnectee} prenom={prenomConnecte}>
      <div className={styles.page}>
        <h1 className={styles.titre}>Documentation</h1>
        {chargement.statut === "erreur" ? (
          <p className={styles.texte}>{MESSAGE_ECHEC_LECTURE}</p>
        ) : (
          <>
            {chargement.statut === "pret" && (
              <p className={styles.texte}>{vide ? "No pages yet" : "Choose a page in the sidebar, or create one."}</p>
            )}
            {actions.erreur !== null && (
              <p className={styles.erreur} role="alert">
                {actions.erreur}
              </p>
            )}
            <div className={styles.actions}>
              <Button
                icon={<FilePlus aria-hidden="true" size={16} />}
                label="New page"
                onClick={() => {
                  actions.nouvellePage(null);
                }}
                tone="primary"
              />
              <Button
                icon={<FolderPlus aria-hidden="true" size={16} />}
                label="New folder"
                onClick={() => {
                  actions.nouveauDossier(null);
                }}
                tone="secondary"
              />
            </div>
          </>
        )}
      </div>
    </AdminShell>
  );
};
