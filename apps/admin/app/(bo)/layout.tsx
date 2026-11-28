import type { ReactNode } from "react";
import { AdminShell } from "@/app/components/admin-shell";

/**
 * Tous les écrans connectés du back-office vivent sous ce groupe : la coque (barre latérale,
 * en-tête) est montée une fois et reste en place d'un écran à l'autre ; seul le contenu change
 * (decisions/2026-11-28-plan-performance-et-architecture.md, lot 1).
 *
 * Hors du groupe, sans coque : `/login` et l'espace partenaire `/p/…`.
 */
export default function BackOfficeLayout({ children }: { children: ReactNode }) {
  return <AdminShell>{children}</AdminShell>;
}
