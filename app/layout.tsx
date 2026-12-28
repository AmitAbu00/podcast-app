import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Heebo } from "next/font/google";
import { t } from "@/view/strings";
import "@/view/screens.css";

const bricolage = Bricolage_Grotesque({ subsets: ["latin"], weight: ["400", "600", "800"], variable: "--font-bricolage" });
// Hebrew titles and shows fall back to Heebo, as on the boards.
const heebo = Heebo({ subsets: ["hebrew"], weight: ["700", "900"], variable: "--font-heebo" });

export const metadata: Metadata = {
  title: t.appName,
  description: t.appLine,
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#F6F4EE",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${bricolage.variable} ${heebo.variable}`}>
      <body>{children}</body>
    </html>
  );
}
