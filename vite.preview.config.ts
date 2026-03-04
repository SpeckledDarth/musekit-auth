import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";

export default defineConfig({
  plugins: [react()],
  root: ".",
  server: {
    host: "0.0.0.0",
    port: 5000,
    allowedHosts: [".replit.dev", ".repl.co", ".replit.app"],
  },
  resolve: {
    alias: {
      "@musekit/database": path.resolve(__dirname, "node_modules/@musekit/database/src"),
      "@musekit/shared": path.resolve(__dirname, "node_modules/@musekit/shared/src"),
      "@musekit/design-system": path.resolve(__dirname, "node_modules/@musekit/design-system/src"),
      "@/lib/utils": path.resolve(__dirname, "node_modules/@musekit/design-system/src/lib/utils"),
      "@": path.resolve(__dirname, "node_modules/@musekit/design-system/src"),
      react: path.resolve(__dirname, "node_modules/react"),
      "react-dom": path.resolve(__dirname, "node_modules/react-dom"),
    },
  },
  define: {
    "process.env.NEXT_PUBLIC_SUPABASE_URL": JSON.stringify(process.env.NEXT_PUBLIC_SUPABASE_URL || ""),
    "process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY": JSON.stringify(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ""),
    "process.env.SUPABASE_SERVICE_ROLE_KEY": JSON.stringify(""),
  },
  build: {
    outDir: "dist-preview",
  },
});
