import type { Metadata } from "next";
import { Bowlby_One, Figtree } from "next/font/google";
import "./globals.css";

const heading = Bowlby_One({ variable: "--font-heading", subsets: ["latin"], weight: "400" });
const body = Figtree({ variable: "--font-body", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "¿Quién usa la CPU? | Simulador de sistema operativo",
  description:
    "Mirá por dentro cómo un sistema operativo reparte la CPU, la memoria y la impresora entre varios programas.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es-AR" className={`${heading.variable} ${body.variable} antialiased`}>
      <body className="font-sans">{children}</body>
    </html>
  );
}
