/** Everything that changes with a release is here. */
const version = "0.55.0";

// A build without the address would publish localhost as the canonical link and in the share tags.
if (!process.env.NEXT_PUBLIC_SITE_URL && process.env.NODE_ENV === "production") {
  throw new Error("Set NEXT_PUBLIC_SITE_URL to the site's public address before building (see .env.production).");
}

export const site = {
  url: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
  github: "https://github.com/Pickadee",
  /** Where the installer will appear: the page to watch until it does. */
  releases: "https://github.com/Pickadee/pickadee-desktop/releases",
  /** Counts who wants Pickadee on which platform, and takes an email from those who offer one (interest/). */
  interest: "https://api.pickadee.org",
  /** Where the header's Contact link goes. */
  contact: "https://github.com/Pickadee/pickadee-desktop/issues",
  /** The picture a shared link shows (app/opengraph-image.jpg). Each layout names it: a layout that sets
   * its own openGraph drops the picture Next.js would otherwise add by itself. */
  share: { url: "/opengraph-image.jpg", width: 1200, height: 630, alt: "A leopard lying in the fork of a tree, looking straight at the camera" },
};

export const release = {
  version,
  /** Off until the installer can be downloaded from GitHub (see .env.production). */
  live: process.env.NEXT_PUBLIC_DOWNLOAD_LIVE === "true",
  url: `https://github.com/Pickadee/pickadee-desktop/releases/download/v${version}/Pickadee_${version}_x64-setup.exe`,
};
