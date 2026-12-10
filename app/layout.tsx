import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Assistant — Questions sur l'islam",
  description: "Une passerelle vers un savant : réponses à des questions précises, tirées uniquement de sources sélectionnées, avec la référence. Cet assistant n'enseigne pas.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  );
}
