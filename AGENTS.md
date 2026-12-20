# AGENTS.md

Vite 8 + React 18 + TypeScript 5 booking calendar for SISK.

## Commands

- `npm ci` - install
- `npm start` - Vite dev server on port 3000, bound to all interfaces (`server.host`). Sandbox previews must also allow the public host: `__VITE_ADDITIONAL_SERVER_ALLOWED_HOSTS=<host> npm start -- --port 12000`
- `npm run build` - production build into `dist/` (Vite does not type-check; `npm run typecheck` is a separate CI step)
- `npm run preview` - serve `dist/` on port 3000
- `npm run lint` - eslint 9 with the flat config in `eslint.config.mjs` (used by CI)
- `npm run lint:fix` - same, with `--fix`
- `npm run typecheck` - `tsc --noEmit` (used by CI)
- `npm run format` - prettier `--write .` (reformats the whole repo; avoid in unrelated changes)
- `npm run isready` - format, lint, build and `firebase deploy --only hosting`

Commits run `lint-staged` from a husky 9 pre-commit hook (`.husky/pre-commit`): prettier and `eslint --fix` on staged files only. `HUSKY=0 git commit` skips it.

## CI

`.github/workflows/ci.yml` runs `npm ci`, `format:check`, `lint`, `typecheck` and `build` on Node 24 for every PR and push to `main`.

## Dependency constraints

- React 19 removed the global `JSX` namespace. Components type their return value as `React.JSX.Element`; every such file already imports React, so no extra type import is needed. Do not reintroduce a global `JSX` shim.
- Vite 8 needs Node `^20.19` or `>=22.12`.
- `index.html` at the repository root is the Vite entry point; `public/` is copied to `dist/` as is.
- Only `VITE_`-prefixed variables reach the client (`import.meta.env`). `.env` values are expanded by npm (`$npm_package_name`), so run `npm start`/`npm run build` rather than bare `vite`.
- Source imports are bare (`components/...`, `models/...`) and resolve through `baseUrl` in `tsconfig.json`; Vite picks them up via `resolve.tsconfigPaths`. `vite.config.mts` sits outside the TS project, so it is ignored by both `tsc` and eslint.
- Vite does not run autoprefixer and the `browserslist` field was dropped with CRA. Add postcss + autoprefixer if older browsers need prefixed CSS.
- `@fullcalendar/*` is pinned to 6.1.x; v7 is a rewrite (headless, plugins merged, Temporal instead of Date) and needs a separate migration.
- Remaining `npm audit` findings are transitive (`websocket-driver` and `yaml` via firebase, `@babel/runtime`); tracked in #90.

## Store conventions

- Redux slices live in `src/store/<domain>/`; thunks return `AppThunk<Promise<void>>` (`src/models/store/store-models.ts`).
- `src/store/dispatch.d.ts` augments `Dispatch` so `useDispatch()` accepts thunks.
- Action types are declared as type aliases (not interfaces) so they stay assignable to redux's `UnknownAction`.
- Theme typing for styled-components lives in `src/styled.d.ts`.
