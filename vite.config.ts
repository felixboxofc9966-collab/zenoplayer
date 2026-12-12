// @lovable.dev/vite-tanstack-config includes TanStack Start, React, Tailwind, aliases, etc.
// Keep Vercel and Cloudflare targets working while selecting Nitro's Netlify preset
// when Netlify builds this repository.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";

const onVercel = Boolean(process.env["VERCEL"]);
const onNetlify = Boolean(process.env["NETLIFY"]);
const onVps = Boolean(process.env["FELIX_VPS"]);

export default defineConfig({
  tanstackStart: {
    server: { entry: "server" },
  },
  nitro: onVercel
    ? {
        preset: "vercel",
        vercel: { functions: { maxDuration: 300 } },
      }
    : onNetlify
      ? {
          preset: "netlify",
        }
      : onVps
        ? {
            preset: "node-server",
          }
      : {
          preset: "cloudflare-module",
          cloudflare: { deployConfig: true, nodeCompat: true },
        },
});
