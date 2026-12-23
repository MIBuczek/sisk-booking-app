/**
 * Firebase web configuration keys, read from the deployment environment.
 *
 * The values are public identifiers (they ship in the browser bundle), but they
 * are per-project, so they live next to the deploy instead of in this file.
 */
const FIREBASE_ENV_KEYS = {
   apiKey: 'VITE_FIREBASE_API_KEY',
   authDomain: 'VITE_FIREBASE_AUTH_DOMAIN',
   projectId: 'VITE_FIREBASE_PROJECT_ID',
   storageBucket: 'VITE_FIREBASE_STORAGE_BUCKET',
   messagingSenderId: 'VITE_FIREBASE_MESSAGING_SENDER_ID',
   appId: 'VITE_FIREBASE_APP_ID'
} as const;

type TFirebaseConfigField = keyof typeof FIREBASE_ENV_KEYS;

type TFirebaseConfig = Record<TFirebaseConfigField, string>;

const CONFIG_ENTRIES = Object.entries(FIREBASE_ENV_KEYS) as [TFirebaseConfigField, string][];

/**
 * Build the Firebase config from a Vite env bag, refusing an incomplete one.
 *
 * @param {Record<string, string | undefined>} env
 * @returns {TFirebaseConfig}
 * @throws {Error} When any of the VITE_FIREBASE_* variables is empty
 */
const resolveFirebaseConfig = (env: Record<string, string | undefined>): TFirebaseConfig => {
   const missing = CONFIG_ENTRIES.filter(([, key]) => !env[key]?.trim()).map(([, key]) => key);

   if (missing.length > 0) {
      throw new Error(
         `Firebase configuration is incomplete, missing: ${missing.join(', ')}. ` +
            'Copy .env.example to .env.local and fill it in, or set the variables in the deployment environment.'
      );
   }

   const entries = CONFIG_ENTRIES.map(
      ([field, key]) => [field, (env[key] ?? '').trim()] as [TFirebaseConfigField, string]
   );

   return Object.fromEntries(entries) as TFirebaseConfig;
};

export {FIREBASE_ENV_KEYS, resolveFirebaseConfig};
export type {TFirebaseConfig, TFirebaseConfigField};
