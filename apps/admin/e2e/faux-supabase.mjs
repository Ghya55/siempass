// Faux Supabase pour les tests de navigation : pas de base, pas de compte, pas de réseau.
// Il sert ce que le back-office lit (clé publique des jetons, tables en lecture) avec un délai
// réglable, pour prouver qu'un appui produit un effet à l'écran AVANT que les données arrivent.
//   node e2e/faux-supabase.mjs            écoute sur FAUX_SUPABASE_PORT (54399)
//   GET /__session                        la valeur du cookie de session d'un compte inventé
//   POST /__delai?ms=2000                 délai appliqué à chaque lecture de table
//   GET /__appels                         le nombre d'appels reçus, par chemin (remis à zéro à la lecture)
import { createServer } from "node:http";
import { generateKeyPairSync, sign } from "node:crypto";

const PORT = Number(process.env.FAUX_SUPABASE_PORT ?? 54399);
const KID = "cle-de-test";
const { publicKey, privateKey } = generateKeyPairSync("ec", { namedCurve: "P-256" });
const jwk = { ...publicKey.export({ format: "jwk" }), kid: KID, alg: "ES256", use: "sig", key_ops: ["verify"] };

const COMPTE = { id: "00000000-0000-4000-8000-000000000001", email: "test@siempass.com" };
const b64 = (valeur) => Buffer.from(typeof valeur === "string" ? valeur : JSON.stringify(valeur)).toString("base64url");

function jeton() {
  const maintenant = Math.floor(Date.now() / 1000);
  const corps = `${b64({ alg: "ES256", typ: "JWT", kid: KID })}.${b64({
    sub: COMPTE.id,
    email: COMPTE.email,
    role: "authenticated",
    aud: "authenticated",
    iat: maintenant,
    exp: maintenant + 3600,
  })}`;
  const signature = sign("sha256", Buffer.from(corps), { key: privateKey, dsaEncoding: "ieee-p1363" });

  return { jeton: `${corps}.${signature.toString("base64url")}`, expire: maintenant + 3600 };
}

function session() {
  const { jeton: access_token, expire } = jeton();

  return `base64-${b64({
    access_token,
    refresh_token: "jeton-de-test",
    token_type: "bearer",
    expires_in: 3600,
    expires_at: expire,
    user: { ...COMPTE, aud: "authenticated", role: "authenticated", app_metadata: {}, user_metadata: {} },
  })}`;
}

const partenaire = (n) => ({
  id: `10000000-0000-4000-8000-00000000000${n}`,
  created_at: `2026-11-1${n}T08:00:00Z`,
  contact_prenom: `Prénom${n}`,
  contact_nom: `Nom${n}`,
  contact_telephone: "+855 00 000 000",
  contact_email: null,
  lieu_nom: `Lieu de test ${n}`,
  lieu_adresse: null,
  lieu_photo: null,
  lieu_description: null,
  avantage: null,
  etat: "brouillon",
  acces_jeton: `jeton-${n}`,
  invitation_envoyee_le: null,
});
const lieu = (n) => ({
  id: `20000000-0000-4000-8000-00000000000${n}`,
  created_at: `2026-11-2${n}T08:00:00Z`,
  partenaire_id: partenaire(n).id,
  auteur_id: COMPTE.id,
  nom: `Bar de test ${n}`,
  tagline: null,
  photo_entete: null,
  contenu: [],
  adresse: null,
  lien_maps: null,
  categorie: null,
  horaires: null,
  avantage: null,
  slug: `bar-de-test-${n}`,
  etat: "brouillon",
  premiere_publication: null,
});
/* Leads (specs/leads.md) : deux leads du compte de test, privé et partagé, et un lead partagé d'un
   autre compte, sans profil (l'auteur s'affiche alors en repli). Du plus récent au plus ancien :
   le faux Supabase ne trie pas. */
const AUTRE_COMPTE = "00000000-0000-4000-8000-000000000002";
const lead = (n, champs) => ({
  id: `30000000-0000-4000-8000-00000000000${n}`,
  created_at: `2026-12-1${n}T08:00:00Z`,
  modifie_le: `2026-12-1${n}T08:00:00Z`,
  auteur_id: COMPTE.id,
  nom: `Lead de test ${n}`,
  type: "venue",
  lien_maps: null,
  notes: null,
  photos: [],
  partage: false,
  ...champs,
});
const LEADS = [
  lead(3, {
    nom: "Mango Bar",
    lien_maps: "https://maps.app.goo.gl/test",
    notes: "Owner Dara, back room for 40 people.",
    /* Storage n'est pas simulé : les adresses signées ne viennent pas, les vignettes se replient. */
    photos: ["30000000-0000-4000-8000-000000000003/menu.jpg", "30000000-0000-4000-8000-000000000003/salle.jpg"],
  }),
  lead(2, { nom: "Kandal Rooftop", partage: true, type: "person" }),
  lead(1, { nom: "Riverside Jazz Café", partage: true, type: "other", auteur_id: AUTRE_COMPTE }),
];

/* Une table absente d'ici se lit vide : l'écran affiche son état vide, ce qui suffit aux tests. */
const TABLES = {
  profiles: [{ id: COMPTE.id, prenom: "Test" }],
  partners: [partenaire(1), partenaire(2)],
  venues: [lieu(1), lieu(2)],
  leads: LEADS,
};

let delai = 0;
let appels = {};
const attendre = (ms) => new Promise((fini) => setTimeout(fini, ms));

createServer(async (requete, reponse) => {
  const url = new URL(requete.url ?? "/", `http://localhost:${PORT}`);
  const repondre = (statut, corps, type = "application/json") => {
    /* `PATCH` et `DELETE` (« Save » d'une modification, « Delete ») passent un pré-vol CORS : la
       méthode doit y être permise, sans quoi le navigateur refuse l'appel. */
    reponse.writeHead(statut, {
      "content-type": type,
      "access-control-allow-origin": "*",
      "access-control-allow-headers": "*",
      "access-control-allow-methods": "GET, POST, PATCH, DELETE, OPTIONS",
    });
    reponse.end(typeof corps === "string" ? corps : JSON.stringify(corps));
  };

  if (requete.method === "OPTIONS") return repondre(204, "");
  if (url.pathname === "/__session") return repondre(200, session(), "text/plain");
  if (url.pathname === "/__appels") {
    const lus = appels;
    appels = {};
    return repondre(200, lus);
  }
  if (url.pathname === "/__delai") {
    delai = Number(url.searchParams.get("ms") ?? 0);
    return repondre(200, { delai });
  }
  appels[url.pathname] = (appels[url.pathname] ?? 0) + 1;
  if (url.pathname === "/auth/v1/.well-known/jwks.json") return repondre(200, { keys: [jwk] });
  if (url.pathname.startsWith("/rest/v1/")) {
    await attendre(delai);
    /* Seul filtre simulé : l'égalité sur une colonne (`?id=eq.<valeur>`), celle des fiches. */
    const filtres = [...url.searchParams].filter(([, valeur]) => valeur.startsWith("eq."));
    const lignes = (TABLES[url.pathname.slice("/rest/v1/".length)] ?? []).filter((ligne) =>
      filtres.every(([colonne, valeur]) => String(ligne[colonne]) === valeur.slice(3)),
    );
    const unSeul = (requete.headers.accept ?? "").includes("vnd.pgrst.object");

    return unSeul ? (lignes[0] ? repondre(200, lignes[0]) : repondre(406, { code: "PGRST116", message: "0 rows" })) : repondre(200, lignes);
  }

  return repondre(404, { message: `faux Supabase : ${url.pathname} n'est pas simulé` });
}).listen(PORT, () => {
  console.log(`faux Supabase sur http://localhost:${PORT}`);
});
