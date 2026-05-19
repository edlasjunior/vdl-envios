import type { Metadata } from "next";
import { Barlow, Barlow_Condensed, Playfair_Display } from "next/font/google";
import "./globals.css";
import Sidebar from "@/components/Sidebar";

const barlow = Barlow({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-barlow",
  display: "swap",
});

const barlowCondensed = Barlow_Condensed({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  variable: "--font-barlow-condensed",
  display: "swap",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["700", "900"],
  style: ["normal", "italic"],
  variable: "--font-playfair",
  display: "swap",
});

export const metadata: Metadata = {
  title: "VDL Envios — Estudio Vitor di Luna",
  description: "Envio de mensagens WhatsApp para clientes do estúdio",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" className={`h-full ${barlow.variable} ${barlowCondensed.variable} ${playfair.variable}`}>
      <body className="h-full flex">
        <Sidebar />
        <main className="flex-1 overflow-auto" style={{ background: "var(--dark)" }}>
          {children}
        </main>
      </body>
    </html>
  );
}
