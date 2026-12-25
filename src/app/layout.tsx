import "@fontsource/rosarivo/400.css";
import "@fontsource-variable/albert-sans/index.css";
import "./globals.css";
import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Shell } from "@/components/Shell";
export const metadata: Metadata = {
  metadataBase: new URL(process.env.SITE_URL ?? "http://localhost:3000"),
  title: { default: "ÉLORIA Beauty Lounge", template: "%s | ÉLORIA" },
  description: "Hair, makeup, skin, nails and bridal by appointment. Try looks on your own photo, privately, before you book.",
};
export const viewport: Viewport = { themeColor: "#2a1022" };
export default function Layout({ children }: { children: ReactNode }) { return <html lang="en-IN"><body><Shell>{children}</Shell></body></html>; }
