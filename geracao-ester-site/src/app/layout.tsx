import type { Metadata } from "next";
import { Open_Sans } from "next/font/google";
import "./globals.css";

const font = Open_Sans({ subsets: ["latin"], weight: ["400", "600", "700", "800"], display: "swap" });

export const metadata: Metadata = {
  title: "Geração Ester",
  description: "Edificar mulheres para melhor servirem a Deus, as suas famílias, igrejas e a sociedade.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-AO">
      <body className={font.className}>{children}</body>
    </html>
  );
}
