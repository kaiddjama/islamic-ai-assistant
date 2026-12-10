import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Assistant — Questions sur l'islam",
  description: "Réponses tirées uniquement de sources sélectionnées, avec la référence de chaque réponse.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  );
}
