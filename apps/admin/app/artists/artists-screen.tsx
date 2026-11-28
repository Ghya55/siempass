"use client";

import { useRouter } from "next/navigation";
import { useState, type FC } from "react";
import { CircleAlert, Mic, Plus } from "lucide-react";
import { AdminListPage, AdminShell } from "../components/admin-shell";
import { ArtistRow } from "../components/artist-row";
import { ArtistTableHeaderRow } from "../components/artist-table-header-row";
import { Button } from "../components/button";
import { EmptyState } from "../components/empty-state";
import { PageHeader } from "../components/page-header";
import { TableCard } from "../components/table-card";
import type { ResultatEcriture } from "../lib/ecriture";
import { creerArtiste, modifierArtiste, supprimerArtiste } from "./actions";
import { ArtistPanel } from "./artist-panel";
import type { Artiste, SaisieArtiste } from "./artiste";
import { DeleteButton } from "./delete-button";
import styles from "./artists-screen.module.css";

export type ArtistsScreenProps = {
  artistes: Artiste[];
  chargementEchoue: boolean;
  /** Adresse du compte connecté, affichée dans la barre latérale. */
  adresseConnectee: string;
  /** Prénom du compte connecté, pour l'avatar de l'en-tête ; `null` s'il n'a pas de profil. */
  prenomConnecte: string | null;
};

type Panneau =
  | { readonly etat: "ferme" }
  | { readonly etat: "creation" }
  | { readonly etat: "fiche"; readonly id: string };

const PANNEAU_FERME: Panneau = { etat: "ferme" };

/* Page « Artists » (350:3 tableau, 350:456 vide, 350:608 erreur de lecture, 350:2090 suppression
   depuis une ligne). Tableau, fiche en panneau de droite. */
export const ArtistsScreen: FC<ArtistsScreenProps> = ({ artistes, chargementEchoue, adresseConnectee, prenomConnecte }) => {
  const router = useRouter();
  const [panneau, setPanneau] = useState<Panneau>(PANNEAU_FERME);
  const [enCours, setEnCours] = useState(false);
  const [erreurEcriture, setErreurEcriture] = useState<string | null>(null);

  const artisteOuvert =
    panneau.etat === "fiche" ? (artistes.find((artiste) => artiste.id === panneau.id) ?? null) : null;
  const panneauVisible = panneau.etat === "creation" || artisteOuvert !== null;

  const ouvrir = (suivant: Panneau): void => {
    setErreurEcriture(null);
    setPanneau(suivant);
  };

  /* Toute écriture suit le même chemin : action serveur, puis rafraîchissement de la liste. */
  const ecrire = async <Resultat extends ResultatEcriture>(
    ecriture: () => Promise<Resultat>,
  ): Promise<Resultat> => {
    setEnCours(true);
    setErreurEcriture(null);
    const resultat = await ecriture();
    setEnCours(false);

    if (resultat.statut === "erreur") {
      setErreurEcriture(resultat.message);
    } else {
      router.refresh();
    }

    return resultat;
  };

  /* ART-4 : une fois créé, le panneau montre la fiche de l'artiste. */
  const creer = async (saisie: SaisieArtiste): Promise<void> => {
    const resultat = await ecrire(() => creerArtiste(saisie));

    if (resultat.statut === "ok") {
      setPanneau({ etat: "fiche", id: resultat.id });
    }
  };

  const supprimer = async (id: string): Promise<void> => {
    const resultat = await ecrire(() => supprimerArtiste(id));

    if (resultat.statut === "ok" && panneau.etat === "fiche" && panneau.id === id) {
      setPanneau(PANNEAU_FERME);
    }
  };

  return (
    <AdminShell
      adresse={adresseConnectee} prenom={prenomConnecte}
      panneau={
        <>
          {panneau.etat === "creation" && (
            <ArtistPanel
              enCours={enCours}
              erreur={erreurEcriture}
              key="creation"
              mode={{ kind: "creation" }}
              onClose={() => {
                ouvrir(PANNEAU_FERME);
              }}
              onSave={(saisie) => {
                void creer(saisie);
              }}
            />
          )}
          {artisteOuvert !== null && (
            <ArtistPanel
              enCours={enCours}
              erreur={erreurEcriture}
              key={artisteOuvert.id}
              mode={{
                kind: "fiche",
                artiste: artisteOuvert,
                onDelete: () => {
                  void supprimer(artisteOuvert.id);
                },
              }}
              onClose={() => {
                ouvrir(PANNEAU_FERME);
              }}
              onSave={(saisie) => {
                void ecrire(() => modifierArtiste(artisteOuvert.id, saisie));
              }}
            />
          )}
        </>
      }
    >
      <AdminListPage
        entete={
          <PageHeader
            primaryAction={
              <Button
                icon={<Plus aria-hidden="true" size={16} />}
                label="Add artist"
                onClick={() => {
                  ouvrir({ etat: "creation" });
                }}
                tone="primary"
              />
            }
            subtitle={null}
            title="Artists"
          />
        }
      >
        {/* Panneau ouvert : l'erreur s'affiche dans le panneau (ART-6).
            FIGMA-MANQUANT: l'échec d'une suppression lancée depuis une ligne, sans panneau ouvert,
            n'est pas dessiné (même rendu que l'erreur d'écriture de Partners et de Venues). */}
        {erreurEcriture !== null && !panneauVisible && <p className={styles.erreur}>{erreurEcriture}</p>}
        {chargementEchoue ? (
          <TableCard>
            <EmptyState icon={<CircleAlert size={24} />} title="Couldn't load artists. Reload the page." />
          </TableCard>
        ) : (
          <TableCard>
            <ArtistTableHeaderRow />
            {artistes.length === 0 ? (
              <EmptyState icon={<Mic size={24} />} title="No artists yet" />
            ) : (
              artistes.map((artiste) => (
                <ArtistRow
                  category={artiste.categorie}
                  deleteAction={
                    <DeleteButton
                      disabled={enCours}
                      onDelete={() => {
                        void supprimer(artiste.id);
                      }}
                      size="sm"
                    />
                  }
                  id={artiste.id}
                  key={artiste.id}
                  name={artiste.nom}
                  onSelect={(id) => {
                    ouvrir({ etat: "fiche", id });
                  }}
                  selected={artiste.id === artisteOuvert?.id}
                  social={artiste.reseau_social ?? "—"}
                />
              ))
            )}
          </TableCard>
        )}
      </AdminListPage>
    </AdminShell>
  );
};
