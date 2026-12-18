import { defineConfig, devices } from '@playwright/test'

const PORT = 4174

// Tests E2E : le front tourne avec Vite ; Keycloak et l'API sont simulés dans le navigateur (voir e2e/mocks.js),
// pour que les tests passent sans back ni Keycloak, en local comme dans la CI.
export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: 'retain-on-failure',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: `npx vite --port ${PORT} --strictPort --bypass-lock`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: false,
    // --bypass-lock : permet de lancer les tests même si « npm run dev » tourne déjà.
    // Ces valeurs remplacent celles du fichier .env : aucune requête ne part vers le vrai back ou Keycloak.
    env: {
      VITE_API_URL: 'http://api.test',
      VITE_KEYCLOAK_URL: 'http://keycloak.test',
      VITE_KEYCLOAK_REALM: 'collector-shop',
      VITE_KEYCLOAK_CLIENT_ID: 'collector-front',
    },
  },
})
