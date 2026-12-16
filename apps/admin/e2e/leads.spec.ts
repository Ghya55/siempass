import { expect, test, type Page } from "@playwright/test";

/* Leads au téléphone (specs/leads.md, PR 2/3) : l'écran mobile à part entière sous le point de
   rupture, sans la coque ; les règles de la fiche qui se voient sans base réelle (LEAD-6,
   LEAD-27) ; la saisie refusée à l'écran (LEAD-14, LEAD-15). Faux Supabase : voir
   faux-supabase.mjs. */

const SUPABASE = "http://localhost:54399";
const TELEPHONE = { width: 390, height: 844 };
const BUREAU = { width: 1440, height: 900 };
const LEAD_PRIVE = "/leads/30000000-0000-4000-8000-000000000003";
const LEAD_PARTAGE_PAR_UN_AUTRE = "/leads/30000000-0000-4000-8000-000000000001";

async function ouvrirConnecte(page: Page, chemin: string): Promise<void> {
  const session = await (await fetch(`${SUPABASE}/__session`)).text();
  await page.context().addCookies([{ name: "sb-localhost-auth-token", value: session, url: "http://localhost:3101" }]);
  await page.goto(chemin);
}

test.beforeEach(async () => {
  await fetch(`${SUPABASE}/__delai?ms=0`, { method: "POST" });
});

test("au téléphone, la liste est un écran à part entière, sans la coque du bureau", async ({ page }) => {
  await page.setViewportSize(TELEPHONE);
  await ouvrirConnecte(page, "/leads");

  await expect(page.getByRole("heading", { level: 1, name: "Leads" })).toBeVisible();
  await expect(page.getByRole("link", { name: /Mango Bar/ })).toBeVisible();
  await expect(page.getByRole("button", { name: "New lead" })).toBeInViewport();
  await expect(page.locator("nav").first()).toBeHidden();
});

test("au bureau, en attendant le tableau, la même liste dans la coque", async ({ page }) => {
  await page.setViewportSize(BUREAU);
  await ouvrirConnecte(page, "/leads");

  await expect(page.getByRole("link", { name: /Mango Bar/ })).toBeVisible();
  await expect(page.locator("nav").first()).toBeVisible();
});

test("fiche de l'auteur : partage et suppression, jamais de conversion (LEAD-6, LEAD-27)", async ({ page }) => {
  await page.setViewportSize(TELEPHONE);
  await ouvrirConnecte(page, LEAD_PRIVE);

  await expect(page.getByRole("heading", { level: 2, name: "Mango Bar" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Open in Google Maps" })).toHaveAttribute("href", "https://maps.app.goo.gl/test");
  await expect(page.getByRole("button", { name: "Share with team" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Delete" })).toBeVisible();
  await expect(page.getByText(/Convert to/)).toHaveCount(0);

  await page.getByRole("button", { name: "Photo 2" }).click();
  await expect(page.getByRole("dialog", { name: "Photo" })).toBeVisible();
  await expect(page.getByText("2 / 2")).toBeVisible();
  await page.getByRole("button", { name: "Close" }).click();
  await expect(page.getByRole("dialog", { name: "Photo" })).toBeHidden();

  await page.getByRole("button", { name: "Delete" }).click();
  await expect(page.getByRole("dialog", { name: "Delete this lead?" })).toBeVisible();
});

test("création : un nom, « Save », retour à la liste (LEAD-22)", async ({ page }) => {
  await page.setViewportSize(TELEPHONE);
  await ouvrirConnecte(page, "/leads/new");
  await page.getByLabel("Name").fill("Night market stand");
  await page.getByRole("button", { name: "Save" }).click();

  await expect(page).toHaveURL(/\/leads$/);
  await expect(page.getByRole("heading", { level: 1, name: "Leads" })).toBeVisible();
});

test("lead partagé d'un autre : « Edit » seulement (LEAD-6)", async ({ page }) => {
  await page.setViewportSize(TELEPHONE);
  await ouvrirConnecte(page, LEAD_PARTAGE_PAR_UN_AUTRE);

  await expect(page.getByRole("button", { name: "Edit" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Delete" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Make private" })).toHaveCount(0);
  await expect(page.getByText(/Convert to/)).toHaveCount(0);
});

test("création : le nom et le lien sont vérifiés à l'écran (LEAD-14, LEAD-15), le retour demande (LEAD-19)", async ({
  page,
}) => {
  await page.setViewportSize(TELEPHONE);
  await ouvrirConnecte(page, "/leads");
  await page.getByRole("button", { name: "New lead" }).click();

  await expect(page.getByRole("heading", { level: 1, name: "New lead" })).toBeVisible();
  await expect(page.getByLabel("Name")).toBeFocused();
  await expect(page.getByRole("radio", { name: "Venue" })).toBeChecked();

  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.getByText("Add a name")).toBeVisible();

  await page.getByLabel("Name").fill("Mango Bar");
  await page.getByLabel("Google Maps link").fill("Mango Bar, Pub Street");
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.getByText("Paste a link", { exact: true }).last()).toBeVisible();
  await expect(page.getByLabel("Google Maps link")).toHaveAttribute("aria-invalid", "true");

  await page.getByRole("link", { name: "Back" }).click();
  await expect(page.getByRole("dialog", { name: "Discard changes?" })).toBeVisible();
});

test("la connexion tient sur un téléphone", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 640 });
  await page.goto("/login");

  await expect(page.getByLabel("Email")).toHaveAttribute("inputmode", "email");
  await expect(page.getByRole("button", { name: "Sign in" })).toBeInViewport();
  const largeurDuDocument = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(largeurDuDocument).toBeLessThanOrEqual(360);
});
