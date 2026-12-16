"use client";

import { createBrowserClient } from "@supabase/ssr";
import { SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL, type Database, type SiemPassSupabaseClient } from "@siempass/db";

/**
 * Client Supabase du back-office, côté navigateur, porteur de la session du compte connecté (lue
 * dans les mêmes cookies que `creerClientAdmin`). Il sert là où le serveur ne peut pas être le
 * passage : l'envoi des photos de lead vers Storage (LEAD-17), et les écritures des leads, que les
 * droits par auteur jugent en base (LEAD-5, LEAD-6, LEAD-8).
 *
 * `createBrowserClient` garde une seule instance par onglet : un onglet n'a qu'une session.
 */
export function clientNavigateur(): SiemPassSupabaseClient {
  return createBrowserClient<Database>(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);
}
