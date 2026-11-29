import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";

/**
 * Precarga las 2 fuentes que pintan la primera pantalla (titular y texto),
 * para que el cambio de fuente no desplace el hero (CLS). Los nombres llevan
 * hash, por eso se inyectan al final del build.
 */
function preloadCriticalFonts(): Plugin {
  const critical = /(big-shoulders-display-latin-800|ibm-plex-sans-latin-400)-normal-[\w-]+\.woff2$/;
  return {
    name: "preload-critical-fonts",
    apply: "build",
    transformIndexHtml: {
      order: "post",
      handler(html, ctx) {
        if (!ctx.bundle) return html;
        const fonts = Object.keys(ctx.bundle).filter((f) => critical.test(f));
        return {
          html,
          tags: fonts.map((f) => ({
            tag: "link",
            attrs: { rel: "preload", href: `/${f}`, as: "font", type: "font/woff2", crossorigin: "" },
            injectTo: "head" as const,
          })),
        };
      },
    },
  };
}

export default defineConfig({
  plugins: [react(), preloadCriticalFonts()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  build: {
    outDir: "dist",
    emptyOutDir: true,
  },
});
