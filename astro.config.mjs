import { defineConfig, fontProviders } from "astro/config";

export default defineConfig({
  site: "https://vc-tamil.vercel.app",
  trailingSlash: "ignore",
  compressHTML: true,
  build: { inlineStylesheets: "always" },
  /* installed with the project and served from our own address */
  fonts: [
    { provider: fontProviders.npm({ remote: false }), name: "Anek Tamil", cssVariable: "--font-head", weights: [400, 600], styles: ["normal"], subsets: ["latin", "latin-ext", "tamil"] },
    { provider: fontProviders.npm({ remote: false }), name: "Hind Madurai", cssVariable: "--font-text", weights: [400, 500, 600], styles: ["normal"], subsets: ["latin", "latin-ext", "tamil"] },
  ],
});
