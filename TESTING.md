# Verification

Run npm run typecheck, npm run lint, npm test and npm run build. Vitest checks the schema and writes a fixture under a fresh temporary directory. Existing legacy rally tests do not measure visual quality.

Start npm run dev and run npm run test:e2e in a second terminal. Use npx playwright install chromium or set BROWSER_CHANNEL=msedge for a local Edge installation. BASE_URL overrides http://127.0.0.1:3000. The browser suite checks routing, player room details, project filtering, password failures, a simulated read-only preview session, import and download, narrow layouts and fallback. It never saves to the live portfolio.

Before publication test real hardware and a touch device. Check camera changes during an active transition, tab suspension, skip, mute, keyboard focus, network failure during save, screen reader navigation and the site's configured storage after restart. Inspect player timing and media links after each asset replacement.