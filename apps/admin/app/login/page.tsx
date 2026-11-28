import type { Metadata } from "next";
import { LoginForm } from "./login-form";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "Sign in — SiemPass Admin",
  description: "Sign in to the SiemPass back-office.",
  robots: { index: false, follow: false },
};

/**
 * Écran de connexion du back-office (decisions/2026-11-10-authentification.md) — Figma 350:2863
 * (clair), 350:2900 (sombre).
 *
 * Aucune inscription, aucun lien de récupération : les comptes sont créés par le seed, sur des
 * adresses factices en @siempass.com. Un visiteur qui n'a pas de compte n'a rien à faire ici, et
 * l'écran ne lui propose rien.
 */
export default function LoginPage() {
  return (
    /* Hors coque, mais dans la portée du thème : le fond est celui de la coque (`shell/bg`), la
       carte et ses composants lisent les variables du thème, en clair comme en sombre. */
    <main className={styles.page} data-theme-scope="back-office">
      <span aria-hidden="true" className={styles.shellGlow} />
      <section className={styles.card}>
        <header className={styles.header}>
          <span className={styles.brand}>SiemPass</span>
          <h1 className={styles.title}>Back-office</h1>
          <p className={styles.subtitle}>Sign in to manage partners.</p>
        </header>
        <LoginForm />
      </section>
    </main>
  );
}
