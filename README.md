<a name="readme-top"></a>

<!-- LOGO AND DEMO -->
<div align="center">
    <img src="src/assets/images/logo_footer.png" alt="Logo" width="auto" height="80">
    <br />
    <h3 align="center">SISK BOOKING TOOL</h3>
    <br />
    <p align="center">
        <a href="https://sisk-booking-tool.netlify.app/#/" target="_blank"><strong>Demo Page</strong></a>
    </p>
</div>

<!--TABLE OF CONTENT LIST -->

<div align="left">
<h3>Table of Content</h3>
    <ol>
    <li>
      <a href="#about-the-project">About The Project</a>
      <ul>
        <li><a href="#built-with">Built Stack</a></li>
        <li><a href="#built-with">File structure</a></li>
      </ul>
    </li>
    <li>
      <a href="#getting-started">Getting Started</a>
      <ul>
        <li><a href="#prerequisites">Prerequisites</a></li>
        <li><a href="#installation">Installation</a></li>
      </ul>
    </li>
    <li><a href="#license">License</a></li>
    <li><a href="#contact">Contact</a></li>
  </ol>
</div>

<!-- ABOUT THE PROJECT -->

## About The Project

The application is designed to administer the booking of sports facilities in the municipality. The system has two panels, a general user and an administrator. Users can send a request for hourly reservations for a particular facility and space on the facility. The administrator can accept or reject reservations. Administrators have 3 levels of access according to their position.

Views available:

- Calender - all reservation visible on week graphic view.
- Reservations - table with all reservations per city and building.
- Clients - table view of all save clients data.
- Buildings - selected building information with basic info and available list of employee
- Summary - option to generate selected client reservation summary per time and building.

<!-- BUILD STACK -->

### Built With

- ![React][React.js]
- ![Redux][Redux]
- ![TypeScript][TypeScript]
- ![StyleComponents][StyleComponents]
- ![ReactHookForm][ReactHookForm]
- ![Husky][Husky]
- ![ReactIcon][ReactIcons]

<!-- FILE STRUCTURE -->

### File Structure

```
├── .husky
├── dist
├── public
├── src
│   ├── assets
│   ├── components
│   │   ├── atoms
│   │   ├── molecules
│   │   └── organisms
│   ├── hooks
│   ├── models
│   ├── providers
│   ├── store
│   ├── style
│   ├── tests
│   ├── theme
│   ├── utils
│   └── views
│       ├── admin-view
│       └── user-view
├── .dockerignore
├── .env
├── .env.example
├── .gitignore
├── .nvmrc
├── .prettierignore
├── .prettierrc
├── docker-compose.yml
├── Dockerfile
├── docs
│   └── firestore-rules.md
├── firebase.json
├── firestore.rules
├── nginx.conf
├── eslint.config.mjs
├── index.html
├── package-lock.json
├── package.json
├── README.md
├── storage.rules
├── tsconfig.json
├── vite.config.mts
└── vitest.config.mts


```

<!-- GETTING STARTED -->

## Getting Started

To install and fire up the project, you will need a database created in google firebase and the addition of firebase-const.ts.

### Prerequisites

This is an example of how to list things you need to use the software and how to install them.

- node & npm
   ```sh
   https://nodejs.org/en (Node 24 - see .nvmrc; package.json requires >=24)
   ```
- optional: docker with the compose plugin, for the container image

<!-- INSTALLATION -->

### Installation

_The following instruction allows you to launch the application locally, but for full use of the application you will need to do a few more steps. It is also possible to run the application as a docker image._

1. Create account on [https://firebase.google.com/](https://firebase.google.com/)
2. Create project - web application project
3. Clone the repo
   ```sh
   git clone https://github.com/MIBuczek/sisk-booking-app
   ```
4. Install NPM packages
   ```sh
   npm install
   ```
5. Run application
   ```sh
   npm start
   ```

### Environment variables

The Firebase web config is read from the environment, so a local, preview or staging build can
point at a different Firebase project. Copy the example file and fill the six values in from
Firebase console -> Project settings -> Your apps:

```sh
cp .env.example .env.local
```

| Variable                            | Firebase field      |
| ----------------------------------- | ------------------- |
| `VITE_FIREBASE_API_KEY`             | `apiKey`            |
| `VITE_FIREBASE_AUTH_DOMAIN`         | `authDomain`        |
| `VITE_FIREBASE_PROJECT_ID`          | `projectId`         |
| `VITE_FIREBASE_STORAGE_BUCKET`      | `storageBucket`     |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | `messagingSenderId` |
| `VITE_FIREBASE_APP_ID`              | `appId`             |

These are public identifiers rather than secrets (they end up in the browser bundle), but every
deployment has its own set, so they stay out of git: `.env.local` is ignored and `.env` keeps
only `VITE_APP_NAME` and `VITE_APP_VERSION`. `vite.config.mts` stops the dev server and the
build when a value is missing, and `src/utils/variables/firebase-config.ts` throws at boot
naming what is missing. CI (`.github/workflows/ci.yml`) passes the production project's values
to the build.

### Docker

The image is multi-stage: `node:24-alpine` runs `npm ci` and `npm run build`, then `nginx:alpine`
serves the static `dist/` output. The runtime image contains no Node.js, no dev dependencies and
no dev server.

```sh
npm run docker:build   # docker compose build
npm run docker:up      # docker compose up, app on http://localhost:3000
```

The build needs the same six `VITE_FIREBASE_*` values, passed as build args. `docker-compose.yml`
marks them required, so export them first or point compose at a file that holds them:

```sh
docker compose --env-file .env.production build
```

`nginx.conf` adds the SPA fallback, gzip and long-lived caching for the fingerprinted
`assets/` bundles.

### Firestore rules

`firestore.rules` is tracked and `firebase.json` wires it (plus `storage.rules`) into the
Firebase CLI, so changes to who may read or write the database are reviewed like code instead
of living only in the console. Read [docs/firestore-rules.md](docs/firestore-rules.md) before
deploying: the live rules have to be reconciled with the file first, and the deploy command is
`npx firebase-tools deploy --only firestore:rules`.

### Booking window

The public calendar does not read the whole collection. `getBookingDataForUser` asks for the
bookings whose `firstDay`/`lastDay` range overlaps the visible window plus a month on each side,
so a first visit costs what the current month holds instead of everything ever booked. Navigation
refetches only when the visible range leaves what is already loaded, and the admin panel keeps its
full reads for approvals, conflicts and CSV exports.

Two one-time steps switch it on. Both are optional: without them the public calendar falls back
to the old full read, so a half-finished rollout never hides a booking.

1. Deploy the composite index: `npx firebase-tools deploy --only firestore:indexes`.
2. Sign in as staff once. The admin panel writes `firstDay`/`lastDay` onto the bookings that
   predate them and then marks `settings/bookingRanges`; until that marker exists the public
   calendar keeps using the full read.

<!-- CHECKS -->

### Checks

Every pull request and every push to `main` runs the same checks in GitHub Actions
(`.github/workflows/ci.yml`, Node 24):

```sh
npm ci              # install exactly what package-lock.json pins
npm run lint        # eslint 9 with the flat config in eslint.config.mjs
npm run format:check
npm run typecheck   # tsc --noEmit with the native TypeScript 7 compiler
npm run build       # production build
npm audit --omit=dev --audit-level=high   # no high or critical advisories in production deps
```

`npm run lint:fix` and `npm run format` are the local variants that rewrite files.

The lint config runs the `eslint-config-airbnb-extended` type-checked preset together with
the React Compiler rules; `AGENTS.md` documents the conventions it enforces.

TypeScript is installed twice through npm aliases: `typescript` resolves to
`@typescript/typescript6`, the 6.0 API that typescript-eslint and editors import, and
`@typescript/native` provides the TypeScript 7 `tsc` binary used by `npm run typecheck`.

Dependency updates are automated with Dependabot (`.github/dependabot.yml`): minor and patch
updates arrive weekly as a single grouped PR per ecosystem, majors arrive one PR each and are
never auto-merged, and patch updates are queued for auto-merge once CI passes. Majors that a
dependency of ours blocks upstream are ignored there with the reason recorded in `AGENTS.md`
(currently ESLint 10 and TypeScript majors). The audit result of every run is appended to the
workflow summary.

Commits run [`lint-staged`](https://github.com/lint-staged/lint-staged) through a husky 9
pre-commit hook (`.husky/pre-commit`): staged JS/TS files are formatted and linted
(`prettier --write`, `eslint --fix`), staged JSON/Markdown/YAML/CSS files are formatted.
Only staged files are touched, and a lint error aborts the commit. `git commit --no-verify`
or `HUSKY=0 git commit` skips the hook.

<!-- LICENSE -->

## License

Distributed under the MIT License. See `LICENSE.txt` for more information.

<!-- CONTACT -->

## Contact Me

- [Linkedin](https://www.linkedin.com/in/miczelbuczek/)
- [Email](michalbuczek@hotmail.com)
- [GitHub Profile](https://github.com/MIBuczek)

<p align="center">(<a href="#readme-top">back to top</a>)</p>

<!-- MARKDOWN LINKS & IMAGES -->

[React.js]: https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB
[Redux]: https://img.shields.io/badge/Redux-764abc?style=for-the-badge&logo=redux&logoColor=white
[TypeScript]: https://img.shields.io/badge/TypeScript-3178c6?style=for-the-badge&logo=typescript&logoColor=white
[StyleComponents]: https://img.shields.io/badge/StyleComponents-palevioletred?style=for-the-badge&logo=stylecomponents&logoColor=pink
[ReactHookForm]: https://img.shields.io/badge/ReactHookForm-20232A?style=for-the-badge&logo=reactHookForm&logoColor=ec5990
[Husky]: https://img.shields.io/badge/Husky-42b983?style=for-the-badge&logo=husky&logoColor=pink
[ReactIcons]: https://img.shields.io/badge/ReactIcons-e91e63?style=for-the-badge&logo=ReactIcons&logoColor=white
