# Firestore rules

`firestore.rules` is the source of truth for who may read and write the Firestore database, and `firebase.json` points the Firebase CLI at it (together with `storage.rules`). Before this file existed the rules lived only in the Firebase console, so no change to them was reviewed or versioned, even though the booking form is open to anonymous visitors.

`.firebaserc`, which holds the project alias, stays ignored: run `firebase use --add` once and the CLI writes it locally.

## What the rules allow

| Collection  | Anonymous                                                          | Staff (`isAdmin`, `isEmployee` or `isOffice`)  | Admin / office         |
| ----------- | ------------------------------------------------------------------ | ---------------------------------------------- | ---------------------- |
| `bookings`  | list and get accepted, non-archived rows; create a pending request | list and get every row; create, update, delete | same as staff          |
| `clients`   | nothing                                                            | read                                           | create, update, delete |
| `buildings` | read                                                               | read                                           | read                   |
| `users`     | nothing                                                            | read own document only                         | read own document only |
| `settings`  | get (by id)                                                        | get                                            | get, write             |

Roles are the boolean flags the app already checks (`utils/functions/credentials-function.ts`), stored in `users/{uid}`; the rules read that document for the caller. Anonymous writes are limited to one shape: a booking with `accepted == false`, `archive == false` and the fields the calendar needs, so a visitor cannot publish an accepted booking or touch an existing one.

## Reconcile with production before the first deploy

The rules that are live in the console were written without this file, so read them there (Firestore Database → Rules) before deploying. Treat `firestore.rules` as the reviewed candidate:

- If production allows something the file denies, add it here deliberately.
- If production denies something the app needs, the app has been working around a console rule; decide which side changes.
- Deploying replaces the live rules, so a mismatch is a production incident, not a warning.

## Deploy

Needs an account with Owner or Editor on the Firebase project:

```sh
npx firebase-tools login
npx firebase-tools use --add          # pick the project once, writes .firebaserc
npx firebase-tools deploy --only firestore:rules
npx firebase-tools deploy --only firestore:indexes   # firestore.indexes.json, when it changes
npx firebase-tools deploy --only storage      # storage.rules, when it changes
```

`settings/bookingRanges` is the only document in `settings`. Staff write it once, when the admin
panel backfills the booking day ranges; every visitor reads it to know whether the windowed
booking query can be used.

After deploying, check the three paths the app depends on: the public calendar lists accepted bookings, the booking form still saves a pending request, and the admin panel loads every booking and can approve one.

CI does not deploy the rules. Doing it from a workflow needs a `FIREBASE_TOKEN` or service account secret and a job that runs on a manual dispatch or a tag, because publishing on every push to `main` would ship rules nobody reviewed. Until that job exists, the command above is the deploy path.

## Check the rules locally

The Firestore emulator plus `@firebase/rules-unit-testing` assert the behaviour above without touching production. It needs JDK 25 (the emulator refuses older runtimes) and two packages installed outside the project:

```sh
mkdir -p /tmp/rules && cd /tmp/rules && npm init -y && npm i @firebase/rules-unit-testing firebase
```

```js
import {readFileSync} from 'node:fs';
import {assertFails, assertSucceeds, initializeTestEnvironment} from '@firebase/rules-unit-testing';
import {addDoc, collection} from 'firebase/firestore';

const env = await initializeTestEnvironment({
   projectId: 'demo-rules',
   firestore: {rules: readFileSync('<repo>/firestore.rules', 'utf8')}
});

const anonymous = env.unauthenticatedContext().firestore();
await assertSucceeds(addDoc(collection(anonymous, 'bookings'), pendingBooking));
await assertFails(addDoc(collection(anonymous, 'bookings'), {...pendingBooking, accepted: true}));
```

Run it with the emulator from the repository root, so `firebase.json` supplies the rules file:

```sh
npx firebase-tools emulators:exec --only firestore --project demo-rules "node /tmp/rules/test.mjs"
```
