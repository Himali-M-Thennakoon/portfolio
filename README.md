# The Quality Court

A cinematic, responsive QA Engineer portfolio built with Next.js, React Three Fiber and Zustand.

## Run locally

```powershell
npm install
npm run dev
```

Open `http://localhost:3000`.

## Commands

- `npm run dev` - development server
- `npm run lint` - ESLint
- `npm run typecheck` - strict TypeScript validation
- `npm test` - unit tests
- `npm run build` - production build
- `npm run test:e2e` - Playwright tests

## Personalisation

Use **Edit portfolio** to update the profile, contact links, education, skills, projects and experience. **Save changes** updates both views and stores your edits in the current browser. **Import JSON** loads an existing portfolio file into the editor. To publish changes for everyone, export the JSON, replace `src/data/portfolio.json` with it, and redeploy.

The deployed site reads its default content from `src/data/portfolio.json`. A browser with previously saved edits can load the site defaults from the editor. The court formation and player assignments are in `src/data/court-zones.ts`.

No personal metrics or achievements are fabricated. Optional sections remain empty until verified data is supplied.

## Architecture

- `src/components/three` - procedural Three.js arena and volleyball animation
- `src/components/interface` - court controls, panels and professional mode
- `src/store` - Zustand navigation and settings state
- `src/data` - central portfolio content
- `src/types` - shared TypeScript contracts

## Court controls

**Watch automatic tour** passes the ball to every player. Each reception moves the camera and opens the player’s portfolio preview. Pause or resume the tour any time. Opening full details pauses the ball until you return to the court.

Click a player or use **Aim at**, then press **Serve**. Press **Space** or tap the action button when it turns green to make a forearm pass, set, or spike. Winning a rally earns a point. Early or missed touches give the opponent a point. The first side to seven wins the match. Each touch opens a player card with a portfolio preview. Select a previous touch to revisit its card, or open its full details to pause the rally. Use **Reset** to return the ball. The speaker button enables ball and crowd sounds. Sound is muted by default.

## Accessibility

The Professional View provides a complete semantic HTML alternative. Court navigation is keyboard accessible through direct zone buttons and the Aim at, Serve and Reset controls. Panels support Escape and include close and back controls.

## Deployment

Use `npm run build`, then deploy to Vercel or Netlify. The application does not require a backend.
