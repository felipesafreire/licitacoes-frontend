import type { Metadata, Viewport } from "next";
import { Archivo, Public_Sans } from "next/font/google";
import { Toaster } from "@/components/ui/sonner";
import { Provedores } from "@/components/base/provedores";
import "./globals.css";

const titulo = Archivo({ variable: "--fonte-titulo", subsets: ["latin"] });
const texto = Public_Sans({ variable: "--fonte-texto", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "Radar de Licitações", template: "%s | Radar de Licitações" },
  description: "Licitações públicas de desenvolvimento de software, classificadas e pontuadas.",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f3f6f5" },
    { media: "(prefers-color-scheme: dark)", color: "#0e1614" },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={`${titulo.variable} ${texto.variable} antialiased`}>
      <body className="min-h-dvh">
        <Provedores>{children}</Provedores>
        <Toaster position="top-center" />
      </body>
    </html>
  );
}
