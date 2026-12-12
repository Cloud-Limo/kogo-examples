import { defineConfig } from '@playwright/test'

// The smoke test, against the server ci/check builds and the pages,
// each started here unless one is already running (README.md, Run it).
export default defineConfig({
  testDir: './e2e',
  workers: 1,
  use: { baseURL: 'http://localhost:5641' },
  webServer: [
    { command: './conduit-server', cwd: '..', port: 8641, reuseExistingServer: true },
    { command: 'npx vite --strictPort', port: 5641, reuseExistingServer: true },
  ],
})
