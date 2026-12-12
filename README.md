# The Quality Court

Tharushika Madubhashani’s QA portfolio places the visitor in a volleyball arena. Use Home, Player Room, Volleyball Court, Scoreboard and Contact, or link directly to #home, #locker, #court, #scoreboard and #contact. The match is a looping exhibition. The contact form prepares a draft in the visitor’s mail app. It cannot confirm delivery.

## Development

Use Node 22+ and npm. Run `npm ci --legacy-peer-deps` to match the existing peer dependency resolution. Copy .env.example to .env.local and set PORTFOLIO_ADMIN_PASSWORD to a private value. Set PORTFOLIO_WRITABLE=true only on a persistent Node installation with write access to src/data. Run `npm run dev` and open http://localhost:3000. Restart after environment changes. SITE_URL is the canonical origin without a trailing slash.

## Changing content

Ctrl+Shift+A or Cmd+Shift+A opens the password prompt. Try Ctrl/Cmd+Shift+E if the browser reserves the first combination. Enter submits. Escape or Cancel closes and discards the in-memory unlock. The password is checked on the server when unlocking and again on every write. Missing credentials disable unlocking. Use HTTPS and restrict or rate-limit the endpoint at the host.

The lazy-loaded CodeMirror console edits the complete JSON. Ctrl/Cmd+F searches and replaces, Ctrl/Cmd+Z undoes, Ctrl/Cmd+Shift+Z redoes. Format JSON validates and indents. Reset restores the last loaded or saved document. Import JSON replaces the buffer after validation. Download JSON writes a local copy via a file picker where available or a browser download. Save Changes validates, writes to a sibling temporary file and renames it over src/data/portfolio.json. The running view updates immediately. A failed write leaves the buffer intact. Concurrent saves are last writer wins. Back up changes before deployment.

The previous browser editor used the local storage key quality-court-portfolio. This version does not automatically publish browser-specific overrides. Transfer any prior edits into the new JSON structure before importing.

## Data

The working example is src/data/portfolio.json. src/data/model.ts defines strict Zod schemas and inferred TypeScript models. Preserve all required keys, including empty lists and strings. Duplicate a project object to add an entry, or remove or reorder objects. Profile includes education, certifications, objectives, languages, leadership, athletics and social links. Experiences contain roles, periods and responsibilities. Skills include category, group and linked project names. Projects include type, description, responsibilities, tools, testing details, challenges, solutions, outcome, status, thumbnail, screenshots and optional evidence. Use site-root paths or HTTP(S) addresses for media and links. Place local media under public.

settings.welcome controls the arena name. settings.visible toggles destinations. settings.arena controls home, away and accent six-digit hex colors, jersey, number, HUD opacity (0.75–1), animation speed (0–2) and audio availability. Sound starts muted. Test contrast after changing colors.

## Deployment

Run `npm run build` and `npm start` for Next.js. Deploy src/data/portfolio.json with the application. A writable instance needs a durable volume mounted at src/data and a single shared file. Vercel and Netlify disable file writes. Keep PORTFOLIO_WRITABLE=false on ephemeral or read-only hosts. Preview locally changes this tab only. Export portfolio.json, replace the source file and rebuild to publish.

For a static build set NEXT_PUBLIC_EXPORT=true and choose a public NEXT_PUBLIC_PREVIEW_PASSWORD before building. Serve out/ as static files. This password is visible in browser code and only gates local preview. Never reuse the server secret. A static host has no write endpoint. Preview is lost on refresh. Metadata and structured data update on the next server request or rebuild.

## Implementation and verification

See [architecture](ARCHITECTURE.md), [asset manifest](ASSETS.md) and [tests](TESTING.md). The people, furniture and stadium use procedural placeholder geometry. The available data has no CV, screenshots or project-specific URLs. Request CV opens email until profile.cvPath is populated. No proficiency scores or unverified outcomes are inferred.