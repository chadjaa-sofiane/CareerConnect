import path from "node:path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import svgr from "vite-plugin-svgr";
import tailwindcss from "@tailwindcss/vite";

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    // keep CRA-style `import { ReactComponent as Logo } from "./logo.svg"` imports working
    svgr({
      svgrOptions: { exportType: "named", namedExport: "ReactComponent" },
      include: "**/*.svg",
    }),
  ],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  server: {
    port: 3000,
    // same behaviour as the former CRA "proxy" setting: forward API + uploaded images to the GraphQL server
    proxy: {
      "/graphql": "http://localhost:5000",
      "/images": "http://localhost:5000",
    },
  },
});
