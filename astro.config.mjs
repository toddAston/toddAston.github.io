import { defineConfig } from "astro/config";

export default defineConfig({
  site: "https://toddaston.github.io",
  output: "static",
  compressHTML: false,
  build: {
    format: "directory",
  },
  markdown: {
    shikiConfig: {
      themes: {
        light: "github-light",
        dark: "github-dark",
      },
      wrap: false,
    },
  },
  vite: {
    server: {
      allowedHosts: [".ts.net"],
    },
    preview: {
      allowedHosts: [".ts.net"],
    },
  },
});
