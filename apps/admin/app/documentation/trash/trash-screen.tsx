"use client";

import { useRouter } from "next/navigation";
import { useState, type FC } from "react";
import { FileText, Folder } from "lucide-react";
import { AdminShell } from "../../components/admin-shell";
import { Button } from "../../components/button";
import { MESSAGE_ECHEC_ENREGISTREMENT, type ResultatEcriture } from "../../lib/ecriture";
import { effacerDefinitivement, restaurer, type ElementDeLaCorbeille } from "../actions";
import { rechargerArbre } from "../use-arbre";
import { ConfirmDialog } from "./confirm-dialog";
import pageStyles from "../documentation.module.css";
import styles from "./trash-screen.module.css";

export type TrashScreenProps = {
  readonly elements: readonly ElementDeLaCorbeille[];
  readonly lectureEchouee: boolean;
  readonly adresseConnectee: string;
  readonly prenomConnecte: string | null;
};

/** DOC-23 : texte exact. */
const MESSAGE_ECHEC_LECTURE = "Couldn't load pages. Reload to try again." as const;

/**
 * La corbeille (bloc 3) : une ligne par élément supprimé, « Restore » et « Delete permanently ».
 *
 * FIGMA-MANQUANT: écran non dessiné (décision du 28/11) ; lignes du tableau des pages de liste.
 */
export const TrashScreen: FC<TrashScreenProps> = ({ elements, lectureEchouee, adresseConnectee, prenomConnecte }) => {
  const router = useRouter();
  const [aEffacer, setAEffacer] = useState<ElementDeLaCorbeille | null>(null);
  const [enCours, setEnCours] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);

  const ecrire = async (ecriture: () => Promise<ResultatEcriture>): Promise<void> => {
    setEnCours(true);
    setErreur(null);
    try {
      const resultat = await ecriture();
      if (resultat.statut === "erreur") {
        setErreur(resultat.message);
      }
    } catch (cause) {
      console.error("Action impossible — corbeille de Documentation", cause);
      setErreur(MESSAGE_ECHEC_ENREGISTREMENT);
    } finally {
      setEnCours(false);
      router.refresh();
      void rechargerArbre();
    }
  };

  return (
    <AdminShell adresse={adresseConnectee} prenom={prenomConnecte}>
      <div className={pageStyles.page}>
        <h1 className={pageStyles.titre}>Trash</h1>
        {erreur !== null && (
          <p className={pageStyles.erreur} role="alert">
            {erreur}
          </p>
        )}
        {lectureEchouee ? (
          <p className={pageStyles.texte}>{MESSAGE_ECHEC_LECTURE}</p>
        ) : elements.length === 0 ? (
          <p className={pageStyles.texte}>Trash is empty</p>
        ) : (
          <ul className={styles.liste}>
            {elements.map((element) => (
              <li className={styles.ligne} key={`${element.genre}-${element.id}`}>
                {element.genre === "dossier" ? (
                  <Folder aria-hidden="true" size={16} />
                ) : (
                  <FileText aria-hidden="true" size={16} />
                )}
                <span className={styles.nom}>{element.nom}</span>
                <Button
                  disabled={enCours}
                  label="Restore"
                  onClick={() => {
                    void ecrire(() => restaurer(element));
                  }}
                  size="sm"
                  tone="secondary"
                />
                <Button
                  disabled={enCours}
                  label="Delete permanently"
                  onClick={() => {
                    setAEffacer(element);
                  }}
                  size="sm"
                  tone="secondary"
                />
              </li>
            ))}
          </ul>
        )}
      </div>
      <ConfirmDialog
        isOpen={aEffacer !== null}
        onCancel={() => {
          setAEffacer(null);
        }}
        onConfirm={() => {
          const element = aEffacer;
          setAEffacer(null);
          if (element !== null) {
            void ecrire(() => effacerDefinitivement(element));
          }
        }}
      />
    </AdminShell>
  );
};
