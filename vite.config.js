import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // Keycloak n'autorise que http://localhost:5173 comme adresse de retour (client collector-front).
  // strictPort : si le port est déjà pris, Vite s'arrête au lieu de passer sur 5174, que Keycloak refuserait.
  server: { port: 5173, strictPort: true },
})
