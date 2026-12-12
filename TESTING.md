# Testing

## Strategy

- Vitest verifies challenge and court-zone data invariants.
- TypeScript and ESLint validate source correctness and code quality.
- Playwright is available for browser-level verification.
- The production build verifies Next.js rendering and static route generation.

## Commands

```powershell
npm test
npm run lint
npm run typecheck
npm run build
npm run test:e2e
```

## Executed results

- `npm test`: 2 test files passed, 4 tests passed.
- `npm run typecheck`: passed.
- `npm run lint`: passed with repository runtime-hook warnings only.
- `npm run build`: passed; `/`, `/_not-found`, `/robots.txt`, and `/sitemap.xml` generated successfully.
- Production server smoke check: `/` returned HTTP 200.
