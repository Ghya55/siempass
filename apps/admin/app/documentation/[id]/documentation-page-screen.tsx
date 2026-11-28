"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FC, type KeyboardEvent } from "react";
import { AdminShell } from "../../components/admin-shell";
import { Button } from "../../components/button";
import { MESSAGE_ECHEC_ENREGISTREMENT } from "../../lib/ecriture";
import { LeaveDialog } from "../../venues/[id]/edit/leave-dialog";
import { useLeaveGuard } from "../../venues/[id]/edit/use-leave-guard";
import { restaurer } from "../actions";
import { CHEMIN_DOCUMENTATION, TITRE_PAR_DEFAUT, type ElementDeLArbre } from "../arbre";
import type { BlocDocumentation, ContenuDePage } from "@siempass/feature-documentation-editor/blocs";
import { afficherTitre, ecouterRenommage, marquerPageNeuve, rechargerArbre, useArbre } from "../use-arbre";
import { PageEditor } from "./page-editor-loader";
import { SaveStatus } from "./save-status";
import { useEnregistrementAuto } from "./use-enregistrement-auto";
import pageStyles from "../documentation.module.css";
import styles from "./documentation-page-screen.module.css";

export type PageOuverte =
  | { readonly etat: "introuvable" }
  | { readonly etat: "erreur" }
  | {
      readonly etat: "ouverte";
      readonly id: string;
      readonly contenu: ContenuDePage;
      /** DOC-46 : ce que « Restore » remet si la page est à la corbeille ; nul sinon. */
      readonly aLaCorbeille: ElementDeLArbre | null;
    };

export type DocumentationPageScreenProps = {
  readonly page: PageOuverte;
  readonly adresseConnectee: string;
  readonly prenomConnecte: string | null;
};

/** DOC-23 : texte exact. */
const MESSAGE_ECHEC_LECTURE = "Couldn't load pages. Reload to try again." as const;

/** Une page de Documentation (bloc 5), ou ce qui la remplace (DOC-22, DOC-23). */
export const DocumentationPageScreen: FC<DocumentationPageScreenProps> = ({ page, adresseConnectee, prenomConnecte }) => {
  if (page.etat === "ouverte") {
    /* `key` : passer d'une page à l'autre repart d'un éditeur neuf, avec son propre enregistrement. */
    return (
      <PageEcrite
        adresseConnectee={adresseConnectee}
        aLaCorbeille={page.aLaCorbeille}
        contenu={page.contenu}
        id={page.id}
        key={page.id}
        prenomConnecte={prenomConnecte}
      />
    );
  }

  return (
    <AdminShell adresse={adresseConnectee} prenom={prenomConnecte}>
      <div className={pageStyles.page}>
        {page.etat === "erreur" ? (
          <p className={pageStyles.texte}>{MESSAGE_ECHEC_LECTURE}</p>
        ) : (
          <>
            <p className={pageStyles.texte}>This page doesn&apos;t exist.</p>
            <Link className={pageStyles.lien} href={CHEMIN_DOCUMENTATION}>
              Back to Documentation
            </Link>
          </>
        )}
      </div>
    </AdminShell>
  );
};

type PageEcriteProps = {
  readonly id: string;
  readonly contenu: ContenuDePage;
  readonly aLaCorbeille: ElementDeLArbre | null;
  readonly adresseConnectee: string;
  readonly prenomConnecte: string | null;
};

const PageEcrite: FC<PageEcriteProps> = ({ id, contenu, aLaCorbeille, adresseConnectee, prenomConnecte }) => {
  const router = useRouter();
  const modifiable = aLaCorbeille === null;
  const enregistrement = useEnregistrementAuto(id, contenu, modifiable);
  const leaveGuard = useLeaveGuard(enregistrement.aDesModificationsNonEnregistrees);
  const [titre, setTitre] = useState(contenu.titre);
  const blocs = useRef<readonly BlocDocumentation[]>(contenu.blocs);
  const titreRef = useRef<HTMLTextAreaElement | null>(null);
  const { pageNeuve } = useArbre();
  const [restauration, setRestauration] = useState<"aucune" | "en-cours" | "echec">("aucune");
  const { modifier } = enregistrement;

  /* DOC-7 : une page qui vient d'être créée reçoit la saisie dans son titre. */
  useEffect(() => {
    if (pageNeuve === id) {
      titreRef.current?.focus();
      marquerPageNeuve(null);
    }
  }, [pageNeuve, id]);

  /* « Rename » dans l'arbre sur la page ouverte : c'est cet écran qui l'écrit, pour qu'un
     enregistrement en attente ne remette pas l'ancien titre. */
  useEffect(() => {
    return ecouterRenommage(id, (renomme) => {
      setTitre(renomme);
      modifier({ titre: renomme, blocs: blocs.current });
    });
  }, [id, modifier]);

  const changerTitre = (suivant: string): void => {
    setTitre(suivant);
    afficherTitre(id, suivant);
    modifier({ titre: suivant, blocs: blocs.current });
  };

  const changerBlocs = (suivants: readonly BlocDocumentation[]): void => {
    blocs.current = suivants;
    modifier({ titre, blocs: suivants });
  };

  /* Le titre est une ligne : Entrée ne l'allonge pas. */
  const toucheTitre = (evenement: KeyboardEvent<HTMLTextAreaElement>): void => {
    if (evenement.key === "Enter") {
      evenement.preventDefault();
    }
  };

  const restaurerLaPage = (element: ElementDeLArbre): void => {
    setRestauration("en-cours");
    void restaurer(element)
      .then((resultat) => resultat.statut === "ok")
      .catch(() => false)
      .then((reussi) => {
        setRestauration(reussi ? "aucune" : "echec");
        if (reussi) {
          router.refresh();
          void rechargerArbre();
        }
      });
  };

  return (
    <AdminShell
      adresse={adresseConnectee}
      demanderSortie={enregistrement.aDesModificationsNonEnregistrees ? leaveGuard.askToLeave : undefined}
      prenom={prenomConnecte}
    >
      <div className={styles.page}>
        <div className={styles.barre}>
          {modifiable ? (
            <SaveStatus etat={enregistrement.etat} onReessayer={enregistrement.reessayer} />
          ) : (
            <div className={styles.corbeille}>
              <span>This page is in Trash.</span>
              <Button
                disabled={restauration === "en-cours"}
                label="Restore"
                onClick={() => {
                  restaurerLaPage(aLaCorbeille);
                }}
                size="sm"
                tone="secondary"
              />
              {restauration === "echec" && <span role="alert">{MESSAGE_ECHEC_ENREGISTREMENT}</span>}
            </div>
          )}
        </div>
        <div className={styles.feuille}>
          <textarea
            aria-label="Title"
            className={styles.titre}
            onChange={(evenement) => {
              changerTitre(evenement.target.value);
            }}
            onKeyDown={toucheTitre}
            placeholder={TITRE_PAR_DEFAUT}
            readOnly={!modifiable}
            ref={titreRef}
            rows={1}
            value={titre}
          />
          <PageEditor blocsInitiaux={contenu.blocs} modifiable={modifiable} onChange={changerBlocs} />
        </div>
      </div>
      <LeaveDialog isOpen={leaveGuard.isAsking} onLeave={leaveGuard.confirmLeave} onStay={leaveGuard.cancelLeave} />
    </AdminShell>
  );
};
