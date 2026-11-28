import { Suspense } from "react";
import type { Metadata } from "next";
import { checkSupabaseConnection } from "@siempass/db";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "SiemPass Admin — socle",
  description: "Page de socle : état de la connexion à Supabase.",
};

async function HomeContenu() {
  const connection = await checkSupabaseConnection();
  const isConnected = connection.status === "connecte";

  return (
    <main className={styles.page}>
      <h1 className={styles.title}>SiemPass — back-office</h1>
      <p className={styles.subtitle}>
        Socle technique. Aucun écran produit : le premier arrive après validation du Figma.
      </p>
      <section className={styles.card}>
        <p className={`${styles.verdict} ${isConnected ? styles.connecte : styles.erreur}`}>
          {isConnected ? "Supabase : connecté" : "Supabase : erreur"}
        </p>
        <p className={styles.detail}>{connection.detail}</p>
      </section>
    </main>
  );
}

/* Lue en base à chaque affichage, derrière `<Suspense>` : rien n'est pré-rendu ni mis en cache.
   FIGMA-MANQUANT: pas d'état de chargement dessiné pour cet écran ; rien ne s'affiche en attendant. */
export default function HomePage() {
  return (
    <Suspense fallback={null}>
      <HomeContenu />
    </Suspense>
  );
}
