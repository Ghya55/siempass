import { expect, test, type Page } from "@playwright/test";

/* Leads (specs/leads.md) : au téléphone (PR 2/3), l'écran mobile à part entière sous le point de
   rupture, sans la coque ; au bureau (PR 3/3), le tableau et son panneau. Les règles de la fiche
   qui se voient sans base réelle (LEAD-6, LEAD-27) ; la saisie refusée à l'écran (LEAD-14,
   LEAD-15). Faux Supabase : voir faux-supabase.mjs. */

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

test("au bureau, le tableau remplace la liste du téléphone, « Leads » au menu (bloc 5)", async ({ page }) => {
  await page.setViewportSize(BUREAU);
  await ouvrirConnecte(page, "/leads");

  await expect(page.getByRole("heading", { level: 1, name: "Leads" })).toBeVisible();
  await expect(page.locator("nav").first().getByRole("link", { name: "Leads" })).toHaveAttribute("aria-current", "page");
  for (const colonne of ["Name", "Type", "Visibility", "Added by", "Added"]) {
    await expect(page.getByText(colonne, { exact: true })).toBeVisible();
  }
  const lignes = page.getByRole("button", { name: /Mango Bar|Kandal Rooftop|Riverside Jazz Café/ });
  await expect(lignes).toHaveCount(3);
  await expect(lignes.first()).toContainText("Mango Bar");
  await expect(page.getByRole("button", { name: /Riverside Jazz Café/ })).toContainText("Shared");
  /* La liste du téléphone est dans la page, mais ne se voit pas. */
  await expect(page.getByRole("link", { name: /Mango Bar/ })).toBeHidden();
});

test("au bureau, le panneau de l'auteur : partage et suppression en haut, jamais de conversion (LEAD-6, LEAD-27)", async ({
  page,
}) => {
  await page.setViewportSize(BUREAU);
  await ouvrirConnecte(page, "/leads");
  await page.getByRole("button", { name: /Mango Bar/ }).click();

  const panneau = page.getByRole("complementary");
  await expect(panneau.getByRole("heading", { level: 2, name: "Mango Bar" })).toBeVisible();
  await expect(panneau.getByText("Added by Test · 13 Dec")).toBeVisible();
  await expect(panneau.getByLabel("Name")).toHaveValue("Mango Bar");
  await expect(panneau.getByLabel("Google Maps link")).toHaveValue("https://maps.app.goo.gl/test");
  await expect(panneau.getByRole("button", { name: "Share with team" })).toBeVisible();
  await expect(panneau.getByRole("button", { name: "Save" })).toBeVisible();
  await expect(page.getByText(/Convert to/)).toHaveCount(0);

  await panneau.getByRole("button", { name: "Delete" }).click();
  await expect(page.getByRole("dialog", { name: "Delete this lead?" })).toBeVisible();
  await page.getByRole("button", { name: "Cancel" }).click();

  /* LEAD-19 : le panneau se ferme sans question, même modifié. */
  await panneau.getByLabel("Notes").fill("Back room for 40 people.");
  await panneau.getByRole("button", { name: "Close" }).click();
  await expect(page.getByRole("complementary")).toHaveCount(0);
  await expect(page.getByRole("dialog")).toHaveCount(0);
});

test("au bureau, lead partagé d'un autre : aucune action en haut, les champs modifiables (LEAD-6)", async ({ page }) => {
  await page.setViewportSize(BUREAU);
  await ouvrirConnecte(page, "/leads");
  await page.getByRole("button", { name: /Riverside Jazz Café/ }).click();

  const panneau = page.getByRole("complementary");
  await expect(panneau.getByLabel("Name")).toHaveValue("Riverside Jazz Café");
  await expect(panneau.getByRole("radio", { name: "Other" })).toBeChecked();
  await expect(panneau.getByRole("button", { name: "Delete" })).toHaveCount(0);
  await expect(panneau.getByRole("button", { name: "Make private" })).toHaveCount(0);
  await expect(panneau.getByRole("button", { name: "Share with team" })).toHaveCount(0);
  await expect(page.getByText(/Convert to/)).toHaveCount(0);
});

test("au bureau, « New lead » ouvre le panneau de création, sans action en haut (bloc 5)", async ({ page }) => {
  await page.setViewportSize(BUREAU);
  await ouvrirConnecte(page, "/leads");
  await page.getByRole("button", { name: "New lead" }).click();

  const panneau = page.getByRole("complementary");
  await expect(panneau.getByRole("heading", { level: 2, name: "New lead" })).toBeVisible();
  await expect(panneau.getByLabel("Name")).toBeFocused();
  await expect(panneau.getByRole("radio", { name: "Venue" })).toBeChecked();
  await expect(panneau.getByRole("button", { name: "Add photo" })).toBeVisible();
  await expect(panneau.getByRole("button", { name: "Delete" })).toHaveCount(0);
  await expect(panneau.getByRole("button", { name: "Share with team" })).toHaveCount(0);

  await panneau.getByRole("button", { name: "Save" }).click();
  await expect(panneau.getByText("Add a name")).toBeVisible();

  await panneau.getByLabel("Name").fill("Night market stand");
  await panneau.getByRole("button", { name: "Save" }).click();
  await expect(page.getByRole("complementary")).toHaveCount(0);
});

test("au bureau, une adresse du téléphone ouvre le panneau du même lead", async ({ page }) => {
  await page.setViewportSize(BUREAU);
  await ouvrirConnecte(page, `${LEAD_PRIVE}/edit`);

  await expect(page).toHaveURL(/\/leads$/);
  await expect(page.getByRole("complementary").getByRole("heading", { level: 2, name: "Mango Bar" })).toBeVisible();
  await expect(page.getByRole("button", { name: /Mango Bar/ })).toHaveAttribute("aria-pressed", "true");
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
