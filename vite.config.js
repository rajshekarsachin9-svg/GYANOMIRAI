import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

function readLocalEnv() {
  const file = resolve(process.cwd(), ".env.local");
  if (!existsSync(file)) return {};
  const entries = {};
  for (const line of readFileSync(file, "utf8").split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    const val = trimmed.slice(eq + 1).trim().replace(/^["']|["']$/g, "");
    if (key.startsWith("VITE_") && val) entries[key] = val;
  }
  return entries;
}

const localEnv = readLocalEnv();
const define = Object.fromEntries(
  Object.entries(localEnv).map(([k, v]) => [
    `import.meta.env.${k}`,
    JSON.stringify(v),
  ]),
);

const supabaseTarget = localEnv.VITE_SUPABASE_URL || process.env.VITE_SUPABASE_URL;
const proxy = /^https?:\/\/[^/]+/i.test(supabaseTarget || "")
  ? {
      "/sb": {
        target: supabaseTarget,
        changeOrigin: true,
        secure: true,
        rewrite: (path) => path.replace(/^\/sb/, ""),
      },
    }
  : undefined;

export default defineConfig({
  plugins: [react()],
  define,
  server: {
    host: "0.0.0.0",
    port: 3000,
    strictPort: true,
    allowedHosts: true,
    proxy,
  },
  preview: {
    host: "0.0.0.0",
    port: 3000,
    strictPort: true,
    allowedHosts: true,
    proxy,
  },
  build: { chunkSizeWarningLimit: 700 },
});
