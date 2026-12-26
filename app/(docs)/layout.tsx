import type { Metadata, Viewport } from "next";
import { Footer, Layout, Navbar } from "nextra-theme-docs";
import { Head } from "nextra/components";
import { getPageMap } from "nextra/page-map";
import { Bulbul } from "@/components/Icons";
import { release, site } from "@/lib/site";
import { faces } from "../fonts";
import "nextra-theme-docs/style.css";
import "./docs.css";

// The help pages: Nextra's docs layout in the site's colours. The pages themselves are Markdown in
// content/, copied from help/ by tools/docs/sync.mjs.
const title = "Pickadee help";
const description = "Answers to the questions photographers ask about Pickadee: importing a card, culling bursts, disk space, species names and the life list.";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: title, template: "%s | Pickadee help" },
  description,
  openGraph: { type: "website", siteName: "Pickadee", title, description, images: [site.share] },
};

export const viewport: Viewport = { themeColor: "#0e0c0b", colorScheme: "dark" };

const navbar = (
  <Navbar logo={<span className="docs-logo"><span className="docs-logo__tile"><Bulbul /></span>Pickadee<small>help</small></span>} logoLink="/" projectLink={site.github}>
    <a className="docs-download" href="/#download">{release.live ? "Download" : "Coming soon"}</a>
  </Navbar>
);

const footer = (
  <Footer>
    <p className="docs-foot">Pickadee is free and open source (AGPL-3.0). <a href={site.contact}>Contact</a></p>
  </Footer>
);

export default async function DocsLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" dir="ltr" className={faces} suppressHydrationWarning>
      {/* The accent is the site's #dcae7c and the ground its #0e0c0b. */}
      <Head color={{ hue: 31, saturation: 58, lightness: { dark: 67, light: 40 } }} backgroundColor={{ dark: "rgb(14,12,11)", light: "rgb(250,247,242)" }} />
      <body>
        <Layout
          navbar={navbar}
          footer={footer}
          pageMap={await getPageMap("/docs")}
          // One look, the site's: dark, with no switch.
          darkMode={false}
          nextThemes={{ defaultTheme: "dark", forcedTheme: "dark" }}
          // The pages are not edited on the web, and there is no feedback form.
          editLink={null}
          feedback={{ content: null }}
          sidebar={{ defaultMenuCollapseLevel: 1, toggleButton: false }}
        >
          {children}
        </Layout>
      </body>
    </html>
  );
}
