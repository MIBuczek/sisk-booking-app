# AGENTS.md

Vite 8 + React 19 + TypeScript 6 booking calendar for SISK.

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
- Source imports are bare (`components/...`, `models`, `utils`). `tsconfig.json` maps each `src` top-level directory with `paths` relative to the repository root (TypeScript 6 deprecates `baseUrl`), and Vite picks the same map up via `resolve.tsconfigPaths`. A new top-level `src` directory needs an entry in that map.
- TypeScript 6 no longer auto-includes `node_modules/@types/*`: only the packages listed in `types` contribute globals, and the project lists none. Browser code must therefore avoid Node globals - use `import.meta.env` (`PROD`, `VITE_*`) instead of `process.env`. `@types/node` stays installed for tooling that runs under Node.
- `moduleResolution` is `bundler`, which is what Vite's own resolution does and what `import.meta` needs. `vite.config.mts` sits outside the TS project, so it is ignored by both `tsc` and eslint.
- TypeScript 7 (the native compiler) is the next hop; 6.0.3 still ships the JS implementation.
- Vite does not run autoprefixer and the `browserslist` field was dropped with CRA. Add postcss + autoprefixer if older browsers need prefixed CSS.
- `@fullcalendar/react` is v7: a headless rewrite where plugins are merged into subpath exports. Import the React package plus the plugins you use (`@fullcalendar/react/list`, `/daygrid`, `/timegrid`, `/interaction`), the theme as a plugin (`@fullcalendar/react/themes/classic`) and its stylesheets (`/skeleton.css`, `/themes/classic/theme.css`, `/themes/classic/palette.css`). Locales are objects (`@fullcalendar/react/locales/pl`) passed to the `locale` prop, not names.
- v7 events take Temporal values; `temporal-polyfill` supplies `Temporal` and `src/utils/functions/calender-functions.ts` only builds `YYYY-MM-DDTHH:mm:ss` strings. Set `timeZone="local"` and `Temporal` parses those strings as wall-clock time. Do not switch to `Date` objects or UTC strings, they shift every booking by the UTC offset.
- v7 theme knobs replace the v6 class overrides. There is no `.fc` root class; pass `className` and colour the parts through the `--fc-classic-*` custom properties in the `CalenderWrapper` styled component. Buttons, events and day lanes are styled via `buttonClass`, `eventClass`, `rowEventClass`, `columnEventClass`, `listItemEventClass` and `dayLaneClass`. `headerToolbar` takes `start`/`center`/`end`, and the event background is `color` (not `backgroundColor`).
- v7 types come from `@fullcalendar/react` (`EventClickInfo`, `EventDisplayInfo`, `ButtonInfo`); the click handler reads the public `arg.event.id`, not `_def.publicId`. Toolbar titles and day headers are formatted by the Intl API, so week titles need an explicit `views.timeGridWeek.titleFormat` to show a date range.
- Remaining `npm audit` findings are transitive (`websocket-driver` and `yaml` via firebase, `@babel/runtime`); tracked in #90.
- Runtime dependencies are all maintained. The loading indicator is a styled-components keyframe spinner (`LoaderDots` in `components/molecules/Loading.tsx`) and CSV reports are built locally (`buildCsv`/`downloadCsv` in `utils/functions/csv-functions.ts`), so `react-loaders`, `loaders.css` and `react-csv` stay out.

## Theme

- `PrepareStore` sits above `ThemeProvider` in `src/index.tsx`, so anything it renders cannot read `theme.*`. `LoaderDots` is used there, which is why its dot colour falls back to `mainTheme.green` when no theme is in context.
- Theme typing for styled-components lives in `src/styled.d.ts`.

## Store conventions

- Redux slices live in `src/store/<domain>/`; thunks return `AppThunk<Promise<void>>` (`src/models/store/store-models.ts`).
- `src/store/dispatch.d.ts` augments `Dispatch` so `useDispatch()` accepts thunks.
- Action types are declared as type aliases (not interfaces) so they stay assignable to redux's `UnknownAction`.
- Theme typing for styled-components lives in `src/styled.d.ts`.
