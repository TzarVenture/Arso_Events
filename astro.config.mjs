// Note: no @ts-check here. @tailwindcss/vite ships Vite 7 types while Astro 5 uses Vite 6; runtime is compatible.
import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";
import vercel from "@astrojs/vercel";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  site: "https://www.arsoevents.com",
  // Every internal link ends in "/". Enforcing it avoids duplicate URLs and redirect loops on Vercel.
  trailingSlash: "always",
  // Pages are prerendered (static). Only /api/enquiry runs as a serverless function.
  adapter: vercel(),
  integrations: [sitemap()],
  vite: {
    plugins: [tailwindcss()],
    // Don't watch build output or raw client files: watching thousands of files causes EMFILE on Windows.
    server: { watch: { ignored: ["**/.vercel/**", "**/dist/**", "**/Images/**"] } },
  },
});
