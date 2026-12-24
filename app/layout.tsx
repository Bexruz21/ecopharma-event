import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "Eco Pharma • Yangi yil taklifnomasi",
  description:
    "Aziz hamkasb, 30-dekabr kuni soat 10:00 da Dolce Vita’da uchrashamiz!",
  icons: { icon: "/favicon.svg" },
  robots: { index: false, follow: false },
  metadataBase: new URL(
    "https://" +
      (process.env.VERCEL_PROJECT_PRODUCTION_URL ||
        "ecopharma-event.vercel.app"),
  ),
  openGraph: {
    title: "Eco Pharma | Yangi yil taklifnomasi",
    description: "30-dekabr 2026 • 10:00–15:00 • Dolce Vita",
    images: [{ url: "/taklifnoma.png", width: 1024, height: 1536 }],
  },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="uz">
      <body>{children}</body>
    </html>
  );
}
