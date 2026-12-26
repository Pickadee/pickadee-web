import nextra from "nextra";

// The help pages at /docs are Markdown files in content/ (see tools/docs/sync.mjs).
const withNextra = nextra({ contentDirBasePath: "/docs" });

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // A plain folder of files in out/, which any web host can serve.
  output: "export",
  // Every page is its own folder with an index.html, so /docs and /docs/cull/keys open on a host
  // that only serves files.
  trailingSlash: true,
  images: { unoptimized: true },
};

export default withNextra(nextConfig);
