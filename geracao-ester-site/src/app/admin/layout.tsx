import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./admin.css";

const inter = Inter({ subsets: ["latin"], display: "swap" });

export const metadata: Metadata = { title: "Painel · Geração Ester", robots: { index: false, follow: false } };

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <div className={inter.className}>{children}</div>;
}
