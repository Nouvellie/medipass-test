import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Configuración de Vite con deduplicación explícita de React para evitar conflictos con react-router-dom
export default defineConfig({
  plugins: [react()],
  resolve: {
    dedupe: ["react", "react-dom"],
  },
});