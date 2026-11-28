"use client";

import { useRouter } from "next/navigation";
import { useState, type FC } from "react";
import { Calendar, CircleAlert, Plus } from "lucide-react";
import { AdminListPage, AdminShell } from "../components/admin-shell";
import { Button } from "../components/button";
import { EmptyState } from "../components/empty-state";
import { PageHeader } from "../components/page-header";
import { TableCard, TableCardHeader, TableCardRow, TableCell } from "../components/table-card";
import { formatJour } from "../lib/dates";
import type { ResultatEcriture } from "../lib/ecriture";
import { creerEvenement, modifierEvenement } from "./actions";
import { EventPanel } from "./event-panel";
import type { EvenementAffiche, LieuChoisissable, SaisieEvenement } from "./evenement";

export type EventsScreenProps = {
  evenements: EvenementAffiche[];
  lieux: LieuChoisissable[];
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

/* Largeur de la colonne « Date » (288:785, 289:960) ; les trois autres partagent la place. */
const LARGEUR_COLONNE_DATE = 120 as const;

/* Page « Events » (313:723 tableau, 313:1015 vide, 313:1139 erreur de lecture). Tableau, fiche en
   panneau de droite ; ni suppression ni billetterie (EVT-7, EVT-18). */
export const EventsScreen: FC<EventsScreenProps> = ({
  evenements,
  lieux,
  chargementEchoue,
  adresseConnectee,
  prenomConnecte,
}) => {
  const router = useRouter();
  const [panneau, setPanneau] = useState<Panneau>(PANNEAU_FERME);
  const [enCours, setEnCours] = useState(false);
  const [erreurEcriture, setErreurEcriture] = useState<string | null>(null);

  const evenementOuvert =
    panneau.etat === "fiche" ? (evenements.find((evenement) => evenement.id === panneau.id) ?? null) : null;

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

  /* Bloc 3 : après « Save », le panneau montre la fiche de l'événement créé. */
  const creer = async (saisie: SaisieEvenement): Promise<void> => {
    const resultat = await ecrire(() => creerEvenement(saisie));

    if (resultat.statut === "ok") {
      setPanneau({ etat: "fiche", id: resultat.id });
    }
  };

  const fermer = (): void => {
    ouvrir(PANNEAU_FERME);
  };

  return (
    <AdminShell
      adresse={adresseConnectee} prenom={prenomConnecte}
      panneau={
        <>
          {panneau.etat === "creation" && (
            <EventPanel
              enCours={enCours}
              erreur={erreurEcriture}
              key="creation"
              lieux={lieux}
              mode={{ kind: "creation" }}
              onClose={fermer}
              onSave={(saisie) => {
                void creer(saisie);
              }}
            />
          )}
          {evenementOuvert !== null && (
            <EventPanel
              enCours={enCours}
              erreur={erreurEcriture}
              key={evenementOuvert.id}
              lieux={lieux}
              mode={{ kind: "fiche", evenement: evenementOuvert }}
              onClose={fermer}
              onSave={(saisie) => {
                void ecrire(() => modifierEvenement(evenementOuvert.id, saisie));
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
                label="Add an event"
                onClick={() => {
                  ouvrir({ etat: "creation" });
                }}
                tone="primary"
              />
            }
            subtitle={null}
            title="Events"
          />
        }
      >
        {chargementEchoue ? (
          <TableCard>
            <EmptyState icon={<CircleAlert size={24} />} title="Couldn't load events. Reload the page." />
          </TableCard>
        ) : (
          <TableCard>
            {/* Figma `EventTableHeaderRow` (288:779). */}
            <TableCardHeader>
              <TableCell>Event</TableCell>
              <TableCell width={LARGEUR_COLONNE_DATE}>Date</TableCell>
              <TableCell>Venue</TableCell>
              <TableCell>Perk</TableCell>
            </TableCardHeader>
            {evenements.length === 0 ? (
              <EmptyState icon={<Calendar size={24} />} title="No events yet" />
            ) : (
              evenements.map((evenement) => (
                /* Figma `EventRow` (289:1013) : la ligne entière ouvre la fiche. */
                <TableCardRow
                  key={evenement.id}
                  onClick={() => {
                    ouvrir({ etat: "fiche", id: evenement.id });
                  }}
                  selected={evenement.id === evenementOuvert?.id}
                >
                  <TableCell tone="strong">{evenement.nom}</TableCell>
                  <TableCell width={LARGEUR_COLONNE_DATE}>{formatJour(evenement.jour)}</TableCell>
                  <TableCell>{evenement.lieuNom}</TableCell>
                  <TableCell tone="muted">{evenement.avantage}</TableCell>
                </TableCardRow>
              ))
            )}
          </TableCard>
        )}
      </AdminListPage>
    </AdminShell>
  );
};
