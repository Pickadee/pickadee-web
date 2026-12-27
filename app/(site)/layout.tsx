import type { Metadata, Viewport } from "next";
import { site } from "@/lib/site";
import { faces } from "../fonts";
import "./site.css";

const title = "Pickadee: cull wildlife photos on Windows";
const description =
  "Pickadee sorts your wildlife photos into keeps and rejects and shows how much disk space the rejects take. It is free and open source, and it runs on your own computer.";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title,
  description,
  alternates: { canonical: "/" },
  openGraph: { type: "website", siteName: "Pickadee", title, description, url: "/", images: [site.share] },
  twitter: { card: "summary_large_image", title, description, images: [site.share] },
};

export const viewport: Viewport = { themeColor: "#0e0c0b", colorScheme: "dark" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={faces}>
      <body>
        <a className="skip" href="#main">Skip to content</a>
        {children}
      </body>
    </html>
  );
}
