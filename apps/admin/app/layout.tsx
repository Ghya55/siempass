import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { SCRIPT_THEME_AVANT_RENDU } from "./lib/theme";
import "./globals.css";

/* Inter est la police du Figma du back-office. Auto-hébergée par `next/font/local` : le fichier est
   dans le dépôt (Inter variable, sous-ensemble latin de @fontsource-variable/inter 5.3.0, licence
   OFL dans fonts/OFL.txt), le build n'a donc besoin d'aucun réseau et le navigateur ne fait aucune
   requête vers un tiers. `display: swap` : le texte s'affiche tout de suite dans la police de repli. */
const inter = localFont({
  src: "./fonts/inter-latin-wght-normal.woff2",
  weight: "100 900",
  style: "normal",
  display: "swap",
  variable: "--font-inter",
});

const THEME_COLOR = "#1b1b1a" as const;

export const metadata: Metadata = {
  title: "SiemPass — back-office",
  description: "Back-office SiemPass : partenaires, offres, ventes, validations.",
  applicationName: "SiemPass Admin",
  // Un back-office ne s'indexe jamais, dans aucun environnement : pas de condition ici.
  robots: { index: false, follow: false },
  appleWebApp: { capable: true, title: "SiemPass Admin", statusBarStyle: "default" },
  icons: { apple: "/apple-touch-icon.png" },
};

export const viewport: Viewport = {
  themeColor: THEME_COLOR,
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    /* `suppressHydrationWarning` : le script ci-dessous pose `data-theme` sur <html> avant
       l'hydratation ; React ne doit pas s'en étonner. Il ne vaut que pour cet élément. */
    <html className={inter.variable} lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: SCRIPT_THEME_AVANT_RENDU }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
