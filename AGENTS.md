# AGENTS.md

Create React App (react-scripts 5) + React 18 + TypeScript 5 booking calendar for SISK.

## Commands

- `npm ci` - install (uses `.npmrc` with `legacy-peer-deps=true`)
- `npm start` - dev server on port 3000 (`PORT=12000 HOST=0.0.0.0 npm start` when previewing in a sandbox)
- `npm run build` - production build into `build/` (runs `tsc` + webpack)
- `npm run lint` - eslint 9 with the flat config in `eslint.config.mjs` (used by CI)
- `npm run lint:fix` - same, with `--fix`
- `npm run typecheck` - `tsc --noEmit` (used by CI)
- `npm run format` - prettier `--write .` (reformats the whole repo; avoid in unrelated changes)
- `npm run deploy` - firebase deploy

Commits run `lint-staged` from a husky 9 pre-commit hook (`.husky/pre-commit`): prettier and `eslint --fix` on staged files only. `HUSKY=0 git commit` skips it.

## CI

`.github/workflows/ci.yml` runs `npm ci`, `format:check`, `lint`, `typecheck` and `build` on Node 24 for every PR and push to `main`.
The build step sets `CI=false` because the `react-datepicker` webpack warning would otherwise fail the build; remove that once Vite replaces react-scripts.

## Dependency constraints

- `react-scripts@5` is EOL and still declares `typescript ^4` as a peer, hence `legacy-peer-deps=true` in `.npmrc`. Do not remove it while TypeScript 5 is used.
- Linting runs on ESLint 9 with `eslint.config.mjs` (flat config, `eslint-config-airbnb-extended`). CRA 5 ships `eslint-webpack-plugin@3`, which only speaks ESLint 7/8, so `.env` sets `DISABLE_ESLINT_PLUGIN=true`; linting happens in `npm run lint` and CI instead of inside `npm run build`.
- `@fullcalendar/*` is pinned to 6.1.x; v7 is a rewrite (headless, plugins merged, Temporal instead of Date) and needs a separate migration.
- `react-datepicker@9` dynamically `require`s the optional `date-fns-tz`, which makes webpack emit a harmless "Critical dependency: the request of a dependency is an expression" warning. `CI=true npm run build` turns that warning into a failure.
- Remaining `npm audit` findings all come from the `react-scripts` build toolchain; they are not shipped in the bundle.

## Store conventions

- Redux slices live in `src/store/<domain>/`; thunks return `AppThunk<Promise<void>>` (`src/models/store/store-models.ts`).
- `src/store/dispatch.d.ts` augments `Dispatch` so `useDispatch()` accepts thunks.
- Action types are declared as type aliases (not interfaces) so they stay assignable to redux's `UnknownAction`.
- Theme typing for styled-components lives in `src/styled.d.ts`.
