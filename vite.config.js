import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv } from "vite";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, import.meta.dirname, "");
  const need = (name) => {
    if (!env[name]) throw new Error(`${name} is missing. Copy .env.example to .env and fill it in.`);
    return env[name];
  };
  const appName = need("APP_NAME");
  const server = {
    host: true, // phones on the shop's network open setup links here
    port: Number(need("PORTAL_PORT")),
    strictPort: true,
    // The browser sees one address for page and API, so the login cookie stays first-party.
    proxy: { "/api": need("API_URL") },
  };
  return {
    plugins: [
      react(),
      tailwindcss(),
      { name: "app-name", transformIndexHtml: (html) => html.replaceAll("%APP_NAME%", appName) },
    ],
    resolve: { alias: { "@": `${import.meta.dirname}/src` } },
    define: { __APP_NAME__: JSON.stringify(appName) },
    server,
    preview: server,
  };
});
