# AGENTS.md

Vite 8 + React 19 + TypeScript 6 booking calendar for SISK.

## Commands

- `npm ci` - install
- `npm start` - Vite dev server on port 3000, bound to all interfaces (`server.host`). Sandbox previews must also allow the public host: `__VITE_ADDITIONAL_SERVER_ALLOWED_HOSTS=<host> npm start -- --port 12000`
- `npm run build` - production build into `dist/` (Vite does not type-check; `npm run typecheck` is a separate CI step)
- `npm run preview` - serve `dist/` on port 3000
- `npm run lint` - eslint 9 with the flat config in `eslint.config.mjs` (used by CI)
- `npm run lint:fix` - same, with `--fix`
- `npm run typecheck` - `tsc --noEmit` with the native TypeScript 7 compiler (used by CI). `npx tsc6 --noEmit` runs the 6.0 API compiler that eslint and editors use, for comparison.
- `npm test` - vitest, one run, no watch (used by CI)
- `npm run test:watch` - vitest in watch mode
- `npm run format` - prettier `--write .` (reformats the whole repo; avoid in unrelated changes)
- `npm run isready` - format, lint, build and `firebase deploy --only hosting`
- `npm run docker:build` / `npm run docker:up` - build the multi-stage image and serve it on port 3000 (see Containers)

Commits run `lint-staged` from a husky 9 pre-commit hook (`.husky/pre-commit`): prettier and `eslint --fix` on staged files only. `HUSKY=0 git commit` skips it.

## CI

`.github/workflows/ci.yml` runs `npm ci`, `format:check`, `lint`, `typecheck`, `test`, `build` and `npm audit` on Node 24 for every PR and push to `main`.

## Tests

`vitest.config.mts` runs the suite in the `node` environment with `resolve.tsconfigPaths`, so tests import through the same aliases as the app (`utils/functions/...`). `eslint.config.mjs` already allows devDependencies under `src/tests/**` and `**/*.test.ts`; the vitest config is added to the ignore list next to `vite.config.mts` because it sits outside `tsconfig.json`'s `include`.

- `test.env.TZ` is pinned to `Europe/Warsaw`. The calendar helpers read local time (`getHours`, `getTimezoneOffset`), so without it a wall clock assertion passes here and fails on the UTC runner.
- Tests cover the pure helpers only: `error-functions`, `csv-functions`, `calender-functions`, `generate-booking-function`, `summary-functions`. There is no DOM in the environment, so `downloadCsv` and the components stay untested until a component test needs `jsdom` and `@testing-library/react`.
- Import the module under test directly (`utils/functions/csv-functions`), not the `utils` barrel, unless the module imports the barrel itself. The barrel initialises Firebase on import, which works in node but slows the suite.
- Shared builders live in `src/tests/fixtures.ts` (`booking`, `client`, `singleBookingDate`, `extraOption`). Extend them instead of writing object literals per test.
- Some tests pin behaviour that looks wrong on purpose, with a comment saying so: the cyclical booking adds a slot past the end day (rounding) and a second slot when the range is one day, and `prepareCalenderItem` reads 03:30 instead of 02:30 for the last hour of CEST. Fixing any of those should change its test.

## Lint policy

`eslint.config.mjs` extends `eslint-config-airbnb-extended` with `eslint-plugin-prettier/recommended`, so the type-checked preset and the React Compiler rules of `eslint-plugin-react-hooks` v7 are active. #91 enabled the rules that had been switched off during the #82 migration:

- Object shapes are `interface`, unions and aliases are `type`, index signatures are `Record<K, V>`. The six redux action aliases in `src/models/store/*-models.ts` stay type aliases: an interface has no implicit index signature, so it is not assignable to redux's `UnknownAction`. Those six lines carry a `consistent-type-definitions` exception with that reason.
- Store and domain models use the enums from `src/utils/variables` instead of `string`: `IPayload.savingStage` is `SAVING_STAGE`, `ISingleBookingDate.status` is `BOOKING_STATUS`, `IClient.type`/`IClientForm.type` are `CLIENT_TYPE` and every action `type` is its `*_STATE` enum. `no-unsafe-enum-comparison` keeps new comparisons honest.
- `TSelect<T = string>` is generic. Option arrays that hold an enum declare it (`CLIENT_OPTIONS`, `BOOKING_STATUS_OPTIONS`) and `findSelectedOption` infers from its arguments, so `select.value === SOME_ENUM.MEMBER` stays type safe.
- Forms read watched values with `useWatch({control, name})`, not `watch()`. `BookingForm` keeps one `watch(cb)` subscription: `useWatch` also fires on mount, which would reset the building and size fields of the booking being edited.
- `eslint` stays on 9.x (#108): `eslint-config-airbnb-extended` 3.3.0, the current latest, peers `eslint ^9.0.0`, and forcing ESLint 10 through `--legacy-peer-deps` crashes at the first `react/*` rule because the bundled `eslint-plugin-react` calls `context.getFilename()`, which ESLint 10 removed. `npm ci` therefore rejects the bump; Dependabot ignores the major until the config package ships ESLint 10 support.
- `react-hooks/set-state-in-effect` is on. State that comes from props, from the store or from other state is derived with `useMemo` or a lazy `useState` initialiser instead of being copied into state from an effect: `Bookings`/`Clients` compute their list from `bookings`/`clients` plus `searchPhase`, `Calender` builds its events from the store, and the modals pick their booking from props. The search field now only reports the phase (`searchContentHandler={(_results, phase) => setSearchPhase(phase)}`), because the list itself is derived from the same `searchContent`. Effects stay for real external systems: the debounced search, the initial calendar loader and the employee message form reset.

## Dependency updates

Automation lives in `.github/dependabot.yml`. Dependabot is used instead of Renovate because it needs no app installation, so the automation starts working as soon as the file is on `main`; switching later is a config swap.

- Weekly on Monday: minor and patch updates arrive as one grouped PR per ecosystem (`minor-and-patch` for npm, `actions` for workflows). Every major gets its own PR.
- `.github/workflows/dependabot-auto-merge.yml` runs `gh pr merge --auto --squash` for `version-update:semver-patch` only, so the merge waits for the "Lint, typecheck and build" check. It needs the repository setting `allow_auto_merge`.
- Majors are never auto-merged. Handle one at a time: open an issue, branch, upgrade, run `format:check`, `lint`, `typecheck`, `build` plus a dev-server or container smoke test, then merge with `Closes #N`.
- Ignored majors: `@types/node` (stays on the Node runtime major), `eslint` (10 is blocked upstream, see Lint policy), `typescript` and `@typescript/native` (the 6.0 API / native 7 split is a manual migration, see Dependency constraints), `react`/`react-dom` (runtime and types have to move together).

### Audit budget

The CI job ends with `npm audit --omit=dev --audit-level=high` and copies the report into the workflow summary. The production tree is currently clean and the step is blocking, so a new high or critical advisory fails the build.

- Fix with `npm audit fix --omit=dev` and review the lockfile diff; transitive bumps inside a caret range are usually safe.
- If the fix needs a major of a parent package, open an issue and pin or ignore the parent meanwhile.
- To accept a finding, force a patched version with `overrides` or lower the step to `--audit-level=critical` in the same PR, and leave the reason plus a follow-up issue behind.

## Runtime

- Node 24 is the supported runtime: `.nvmrc` pins it and `package.json` declares `"engines": {"node": ">=24"}`. Vite 8 itself would accept `^20.19`/`>=22.12`, but the repo standardises on 24 (that is also what CI and the Docker build stage use).
- `.env` interpolates `$npm_package_name` / `$npm_package_version`, so it is expanded by npm, not by Vite. Build through `npm run build` / `npm start`; a bare `vite build` bakes empty strings into the footer version.
- The Firebase web config comes from six `VITE_FIREBASE_*` variables, listed once in `utils/variables/firebase-config.ts`. `vite.config.mts` throws before `serve` and `build` when one is missing and `firebase-const.ts` throws at boot, so neither the dev server nor a bundle starts half configured. `firebase-const` is imported directly (`utils/variables/firebase-const`), never through the `utils` barrel: it calls `initializeApp`, and the pure unit tests import that barrel. `.env.example` lists the variables, `.env.local` is ignored, and `.env` keeps only the app name and version.

## Containers

- `Dockerfile` is multi-stage: `node:24-alpine` runs `npm ci` (`HUSKY=0`, the hook has no git repo to install into) and `npm run build`, then `nginx:alpine` serves only the copied `dist/`. Nothing from the build stage - no Node, no `node_modules` - reaches the runtime image.
- `nginx.conf` replaces the default site config: `try_files` fallback to `index.html` (hash routing means only the shell is needed), gzip for css/js/json/svg, `immutable` caching for `/assets/` (Vite fingerprints those names) and `no-cache` for `index.html` so a deploy is picked up.
- `docker compose` publishes the container's port 80 on host 3000, matching the dev server. It no longer bind-mounts the source over the built assets.
- Compose also reads `.env` for interpolation, so running `docker compose ...` directly warns about unset `npm_package_*`. Use `npm run docker:build` / `npm run docker:up`, where npm supplies those variables.
- The build stage takes the six `VITE_FIREBASE_*` values as build args (`ARG` to `ENV` before `npm run build`), and `docker-compose.yml` requires them with `${VAR:?}`: a build without them stops with a readable message instead of shipping a bundle that throws on boot.
- `firebase.json` is tracked: it serves `dist/` with an SPA rewrite for `npm run isready` (`firebase deploy --only hosting`) and wires `firestore.rules` / `storage.rules` into the CLI. `.firebaserc` stays local, since it only names the project.

## Dependency constraints

- React 19 removed the global `JSX` namespace. Components type their return value as `React.JSX.Element`; every such file already imports React, so no extra type import is needed. Do not reintroduce a global `JSX` shim.
- Vite 8 needs Node `^20.19` or `>=22.12`.
- `index.html` at the repository root is the Vite entry point; `public/` is copied to `dist/` as is.
- Only `VITE_`-prefixed variables reach the client (`import.meta.env`). `.env` values are expanded by npm (`$npm_package_name`), so run `npm start`/`npm run build` rather than bare `vite`.
- Source imports are bare (`components/...`, `models`, `utils`). `tsconfig.json` maps each `src` top-level directory with `paths` relative to the repository root (TypeScript 6 deprecates `baseUrl`), and Vite picks the same map up via `resolve.tsconfigPaths`. A new top-level `src` directory needs an entry in that map.
- TypeScript 6 no longer auto-includes `node_modules/@types/*`: only the packages listed in `types` contribute globals, and the project lists none. Browser code must therefore avoid Node globals - use `import.meta.env` (`PROD`, `VITE_*`) instead of `process.env`. `@types/node` stays installed for tooling that runs under Node.
- `moduleResolution` is `bundler`, which is what Vite's own resolution does and what `import.meta` needs. `vite.config.mts` sits outside the TS project, so it is ignored by both `tsc` and eslint.
- TypeScript is installed twice through npm aliases, as the 7.0 release notes recommend: `typescript` is `npm:@typescript/typescript6`, the package that still ships the 6.0 JavaScript API for typescript-eslint and editors, and `@typescript/native` is `npm:typescript@^7`, the native compiler behind the `tsc` binary. `typescript@7` exports only `version` at its package root, so nothing may `import` it as a compiler API; `typescript6` exposes just `tsc6`, which leaves `tsc` to the native binary.
- `npm run typecheck` therefore runs the native compiler (about 1s against 5s for 6.0.3 on this codebase) while `npm run lint` still parses through the 6.0 API. Both report the same result; check them together when a type error is disputed.
- `target` is `es2022`, matching Vite 8's `baseline-widely-available` output. `lib` stays `esnext` because nothing is emitted by `tsc` - Vite and rolldown decide the runtime syntax.
- Vite does not run autoprefixer and the `browserslist` field was dropped with CRA. Add postcss + autoprefixer if older browsers need prefixed CSS.
- `@fullcalendar/react` is v7: a headless rewrite where plugins are merged into subpath exports. Import the React package plus the plugins you use (`@fullcalendar/react/list`, `/daygrid`, `/timegrid`, `/interaction`), the theme as a plugin (`@fullcalendar/react/themes/classic`) and its stylesheets (`/skeleton.css`, `/themes/classic/theme.css`, `/themes/classic/palette.css`). Locales are objects (`@fullcalendar/react/locales/pl`) passed to the `locale` prop, not names.
- v7 events take Temporal values; `temporal-polyfill` supplies `Temporal` and `src/utils/functions/calender-functions.ts` only builds `YYYY-MM-DDTHH:mm:ss` strings. Set `timeZone="local"` and `Temporal` parses those strings as wall-clock time. Do not switch to `Date` objects or UTC strings, they shift every booking by the UTC offset.
- v7 theme knobs replace the v6 class overrides. There is no `.fc` root class; pass `className` and colour the parts through the `--fc-classic-*` custom properties in the `CalenderWrapper` styled component. Buttons, events and day lanes are styled via `buttonClass`, `eventClass`, `rowEventClass`, `columnEventClass`, `listItemEventClass` and `dayLaneClass`. `headerToolbar` takes `start`/`center`/`end`, and the event background is `color` (not `backgroundColor`).
- v7 types come from `@fullcalendar/react` (`EventClickInfo`, `EventDisplayInfo`, `ButtonInfo`); the click handler reads the public `arg.event.id`, not `_def.publicId`. Toolbar titles and day headers are formatted by the Intl API, so week titles need an explicit `views.timeGridWeek.titleFormat` to show a date range.
- `npm audit` is clean, dev tree included. The advisories that used to sit here (`@babel/*`, `braces`, `browserslist`, `micromatch`, `semver` through the Vite/Babel toolchain) were fixed by `npm audit fix`, a `package-lock.json`-only change (@babel 7.24 to 7.29, browserslist 4.30, micromatch 4.0.8). Try that first when a toolchain advisory lands, and record whatever it cannot reach with the pin and a follow-up issue.
- Helpers come from `lodash-es`, never `lodash`: the CommonJS build is a single blob rolldown cannot tree-shake, so all 72K shipped for seven functions (`cloneDeep`, `debounce`, `isEmpty`, `isEqual`, `isNil`, `uniq`, `uniqWith`). Types come from `@types/lodash-es`, which lags the runtime package and is fine because the API is frozen.
- Runtime dependencies are all maintained. The loading indicator is a styled-components keyframe spinner (`LoaderDots` in `components/molecules/Loading.tsx`) and CSV reports are built locally (`buildCsv`/`downloadCsv` in `utils/functions/csv-functions.ts`), so `react-loaders`, `loaders.css` and `react-csv` stay out.

## Bundle

- `TopNav` and `Footer` are static imports. Lazy-loading the two elements that are always on screen bought 11K of code splitting and cost a spinner plus a layout shift on every load; static, they render in the first commit and rolldown collapses the `TextInputField`/`Modal`/`Checkbox` shared chunks into the entry, so the shell is one request instead of six at the same gzip size.
- Routes are lazy in `src/views/Root.tsx`, and so is the booking form: `Main` and `Bookings` load `ModalBooking`/`BookingForm` through `React.lazy` with a local `Suspense`. The booking tree is ~190K raw / 46K gzip, so importing it statically puts react-select and react-datepicker back into the first load.
- The entry chunk carries `firebase/app` and `firebase/firestore/lite` plus the vendor set, because `src/utils/index.ts` re-exports `firebase-const` and every slice imports `utils`. `firebase/auth` is not in it: `store/auth/firebase-auth.ts` names the three SDK entry points it needs and `authAction` pulls that module in with `import()`, so its 84K chunk arrives on the first login or logout.
- Firestore imports come from `firebase/firestore/lite`, never `firebase/firestore`: the app only does one-shot reads and writes and never touches `onSnapshot`, offline persistence or `serverTimestamp`, so the listener and cache machinery is dead weight (the entry chunk fell from 289K to 182K gzip when the import moved, measured in #150). Lite snapshots carry no `_document`, so create metadata cannot be read off them; `parseFirebaseBookingData` falls back from `createdAt` to `modifiedAt` to an empty string, which the timestamp panel prints as `Unknown`. Serving the calendar over an API or the REST API instead would save only the remaining 34K gzip, so that rewrite stays out of scope.
- Do not `import('firebase/auth')` straight from a thunk. A dynamic import yields the package namespace, so rolldown keeps every export and the chunk grows from 84K to 132K; the wrapper module keeps the static named imports tree-shakeable.

## Theme

- `PrepareStore` sits above `ThemeProvider` in `src/index.tsx`, so anything it renders cannot read `theme.*`. `LoaderDots` is used there, which is why its dot colour falls back to `mainTheme.green` when no theme is in context.
- Theme typing for styled-components lives in `src/styled.d.ts`.
- Styling props stay off the DOM through `withConfig({shouldForwardProp: omitProps(...)})` from `src/style/styledProps.ts`. styled-components only strips `$`-prefixed props, so without the filter React warns about `small`, `bold`, `secondary`, `active`, `invalid`, `empty`, `checked`, `isAccepted` and the like, and the attributes end up in the markup. Add a new styling prop to that component's `omitProps` list, and put the filter on the base element (`Paragraph`), not on a `styled(Paragraph)` wrapper, which would stop the prop from reaching the component that draws the styles. Transient props are not an option here for the same reason.

## HTML templates

- Any value interpolated into an HTML string — a template literal assigned to `innerHTML`, or passed to `document.write` — goes through `escapeHtml` from `src/utils/functions/html-functions.ts`. Booking messages, per-slot comments and client details come from the public form, and the printed report writes into a popup on the app's own origin, so unescaped text there runs as script with the admin session's access.
- The report popup opens `new URL('#/raport-najmów', window.location.href).href`, so dev and staging print against themselves instead of the production deployment.

## Error handling

- `ErrorBoundary` (`src/components/molecules/`) wraps the routed views only, so a view that throws shows the `ServerError` page with the nav and footer still usable. It sits inside `AppWrapper` deliberately: a boundary above `TopNav` would take the whole page down for a broken view, and one per route would need a boundary in every route element.
- The boundary clears itself when `resetKey` (the router pathname) changes, so navigating away from a broken page recovers without a reload. Anything that renders a `Routes`/`Outlet` outside `RoutedViews` in `Root.tsx` loses that recovery.
- Render errors are logged with `console.error`; there is no error reporting service, so the browser console is the only trace. `eslint` warns on `console` and the warning is accepted here.

## Form fields

- Form fields are built from `src/components/molecules/forms/fields/`: `FormField` renders the wrapper, label and error line, and `SelectController` / `TextController` / `CheckboxController` wire react-hook-form's `Controller` to the matching atom. A new field is a `FormField` plus one controller, not a hand-written `Controller` block.
- `FormField` defaults to `SelectWrapper`; pass `wrapper` for the other wrappers (`InputWrapper`, `AutocompleteWrapper`, `ArchiveWrapper`).
- `SelectController` only applies `customStyles` when `withCustomStyles` is set, because the client picker keeps react-select's default look.
- Shared validation rules come from `utils/variables/form-rules.ts` (`requiredRules()`, `lengthRules(min, max)`); their messages are what the forms show, so keep them byte-identical when editing.
- `Label` is a real `<label>`; `FormField` gives its control an id through `field-context.ts`, which the controllers read with `useFieldIds()`. A field built by hand (a raw `Controller`, `MonthPicker`, `AutocompleteTextInput`, `Checkbox`) needs `htmlFor` on the `Label` and the same `id` on the control. Non-control children (a `ButtonGroup`, a `Paragraph`) must not get an `htmlFor`; label the group with `ariaLabelledBy` instead.

## Firestore rules

- `firestore.rules` is tracked, `firebase.json` wires it and `storage.rules`, and `.firebaserc` stays ignored. The deploy path plus the reconcile-with-console step are in `docs/firestore-rules.md`.
- The rules follow the client's real paths: `buildings` is read at boot by every visitor (`PrepareStore`), `bookings` is public for accepted non-archived rows, anonymous create is limited to `accepted == false && archive == false` with the calendar fields, `clients` are readable by staff and writable by admin/office, and `users/{uid}` is readable only by its owner. Roles are the `users/{uid}` flags, which the rules read with `get()`.
- `parseFirebaseBookingData` maps `bookingTime` and `selectedOptions`, so a document created without those arrays breaks the list for every reader; that is why the anonymous create rule checks the field types.

## Store conventions

- Failed actions end with `reportStoreError('<actionName>', err)` from `utils/functions/error-functions.ts`, not a rethrow. Every store action already dispatches its error state, so the failure is visible in the UI; nothing awaits `dispatch(...)` anywhere in `src` (no `await dispatch(`, no `.catch(`), which made the old `throw new Error(JSON.stringify(err))` an unhandled rejection carrying `"{}"` — `message`, `stack` and `name` are not enumerable. `toErrorMessage` is the pure half of the helper and is what a test runner should cover first.

- Redux slices live in `src/store/<domain>/`; thunks return `AppThunk<Promise<void>>` (`src/models/store/store-models.ts`).
- `src/store/dispatch.d.ts` augments `Dispatch` so `useDispatch()` accepts thunks.
- Action types are declared as type aliases (not interfaces) so they stay assignable to redux's `UnknownAction`.
- `useSelector` selects one slice (`(state: IReduxState) => state.bookingStore`), never the whole state. Returning the root state subscribes the component to every action in the app, which react-redux reports as `Selector unknown returned the root state`; a slice keeps its reference until it changes, so no `shallowEqual` is needed.
- Theme typing for styled-components lives in `src/styled.d.ts`.

## Booking window

- The public calendar loads a window, not the collection: `getBookingDataForUser` filters on `lastDay >= start` and `firstDay < end` (half-open `YYYY-MM-DD` keys), widened by `BOOKING_WINDOW_MARGIN_DAYS` (31) and capped by `BOOKING_WINDOW_LIMIT` (1000, logged when reached). `Calender` drives it: one fetch on mount for the week around today, then `datesSet` refetches only when the visible range leaves `loadedBookingWindow`.
- Documents carry `firstDay`/`lastDay`, written by `addBooking`/`updateBooking` through `getBookingDayRange(bookingTime)`. `bookingTime` is an array of maps, so Firestore cannot range-query it; these two scalar keys are what make the window possible, and every new write path has to keep them in sync.
- `settings/bookingRanges` is the rollout marker. Staff write it after `backfillBookingRanges` - dispatched by `Admin` once the user document has staff rights - has filled the keys on older documents. Until the marker exists, or when the windowed query throws (composite index not deployed, rules older than the code), `getBookingDataForUser` falls back to the full read and marks the whole collection as loaded, so the calendar never shows less than it did before.
- The composite index lives in `firestore.indexes.json` (`accepted`, `archive`, `lastDay`, `firstDay`) and is wired through `firebase.json`. `npm run isready` deploys hosting only; the index needs `npx firebase-tools deploy --only firestore:indexes`.
- The admin panel still reads every booking (`getBookingsData`, `getBookingsDataByDate`): approvals, conflict checks and CSV exports need the whole set.
