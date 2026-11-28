import { expect, test, type Page } from "@playwright/test";

/* Ce que Ghya exige du back-office : un appui produit un effet visible tout de suite ; si les
   données ne sont pas là, un squelette. Ces tests ralentissent les données de deux secondes et
   vérifient ce qui est à l'écran bien avant. Une régression casse la CI. */

const SUPABASE = "http://localhost:54399";
const DELAI_DES_DONNEES_MS = 2000;
/* « Tout de suite » : large devant les 80 ms du repli, très en dessous du délai des données. */
const IMMEDIAT_MS = 500;

async function regler(delaiMs: number): Promise<void> {
  await fetch(`${SUPABASE}/__delai?ms=${delaiMs}`, { method: "POST" });
}

async function appelsRecus(): Promise<Record<string, number>> {
  return (await (await fetch(`${SUPABASE}/__appels`)).json()) as Record<string, number>;
}

async function ouvrirConnecte(page: Page, chemin: string): Promise<void> {
  const session = await (await fetch(`${SUPABASE}/__session`)).text();
  await page.context().addCookies([{ name: "sb-localhost-auth-token", value: session, url: "http://localhost:3101" }]);
  await page.goto(chemin);
}

test.beforeEach(async () => {
  await regler(0);
});

test.afterAll(async () => {
  await regler(0);
});

test("sans session, tout mène à l'écran de connexion", async ({ page }) => {
  await page.goto("/venues");
  await expect(page).toHaveURL(/\/login$/);
});

test("le menu répond tout de suite : entrée active, titre et squelette avant les données", async ({ page }) => {
  await ouvrirConnecte(page, "/partners");
  await expect(page.getByText("Prénom1 Nom1")).toBeVisible();
  /* Laisse aux liens visibles le temps de précharger leur coque de route. */
  await page.waitForLoadState("networkidle");
  await regler(DELAI_DES_DONNEES_MS);

  await page.getByRole("link", { name: "Venues", exact: true }).click();

  await expect(page.getByRole("link", { name: "Venues", exact: true })).toHaveAttribute("aria-current", "page", {
    timeout: IMMEDIAT_MS,
  });
  await expect(page.getByRole("heading", { level: 1, name: "Venues" })).toBeVisible({ timeout: IMMEDIAT_MS });
  await expect(page.locator("[aria-busy=true]").first()).toBeVisible({ timeout: IMMEDIAT_MS });
  await expect(page.getByText("Bar de test 1")).toBeHidden();

  /* Puis les données remplacent le squelette. */
  await expect(page.getByText("Bar de test 1")).toBeVisible({ timeout: DELAI_DES_DONNEES_MS + 3000 });
  await expect(page.locator("[aria-busy=true]")).toHaveCount(0);
});

test("la coque reste montée d'un écran à l'autre", async ({ page }) => {
  await ouvrirConnecte(page, "/partners");
  await expect(page.getByText("Prénom1 Nom1")).toBeVisible();
  await page.locator("nav").first().evaluate((barre) => {
    barre.setAttribute("data-temoin", "montee-une-fois");
  });

  await page.getByRole("link", { name: "Venues", exact: true }).click();
  await expect(page.getByText("Bar de test 1")).toBeVisible();
  await page.getByRole("link", { name: "Sales", exact: true }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Sales" })).toBeVisible();

  await expect(page.locator("nav").first()).toHaveAttribute("data-temoin", "montee-une-fois");
});

test("coque de route pas encore préchargée : l'app affiche elle-même le squelette", async ({ page }) => {
  /* Le cas qui restait muet sur Thija : préchargement non abouti, serveur lent. Ici, aucun
     préchargement ne passe et toute réponse de navigation attend deux secondes. */
  await page.route("**/*", async (route) => {
    const entetes = route.request().headers();
    if (entetes["next-router-prefetch"] !== undefined || entetes["next-router-segment-prefetch"] !== undefined) {
      await route.abort();
      return;
    }
    if (entetes["rsc"] !== undefined) {
      await new Promise((fini) => setTimeout(fini, DELAI_DES_DONNEES_MS));
    }
    await route.continue();
  });
  await ouvrirConnecte(page, "/partners");
  await expect(page.getByText("Prénom1 Nom1")).toBeVisible();

  await page.getByRole("link", { name: "Events", exact: true }).click();

  await expect(page.getByRole("link", { name: "Events", exact: true })).toHaveAttribute("aria-current", "page", {
    timeout: IMMEDIAT_MS,
  });
  await expect(page.getByRole("heading", { level: 1, name: "Events" })).toBeVisible({ timeout: IMMEDIAT_MS });
  await expect(page.locator("[aria-busy=true]").first()).toBeVisible({ timeout: IMMEDIAT_MS });
});

test("la session se vérifie sans appeler Supabase Auth", async ({ page }) => {
  await ouvrirConnecte(page, "/partners");
  await expect(page.getByText("Prénom1 Nom1")).toBeVisible();
  await appelsRecus();

  await page.getByRole("link", { name: "Venues", exact: true }).click();
  await expect(page.getByText("Bar de test 1")).toBeVisible();

  const appels = await appelsRecus();
  /* `getUser()` coûtait un aller-retour au proxy et un autre dans la page, à chaque navigation. */
  expect(appels["/auth/v1/user"] ?? 0).toBe(0);
  /* Le prénom du compte n'est pas relu : la coque, qui le porte, n'est pas rendue de nouveau. */
  expect(appels["/rest/v1/profiles"] ?? 0).toBe(0);
});
