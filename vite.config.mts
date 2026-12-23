import react from '@vitejs/plugin-react';
import {defineConfig, loadEnv} from 'vite';
import {FIREBASE_ENV_KEYS} from './src/utils/variables/firebase-config';

const REQUIRED_FIREBASE_ENV = Object.values(FIREBASE_ENV_KEYS);

export default defineConfig(({mode}) => {
   const env = loadEnv(mode, process.cwd(), 'VITE_');
   const missing = REQUIRED_FIREBASE_ENV.filter((key) => !env[key]?.trim());

   // A build without a Firebase project produces a bundle that throws on boot,
   // so stop here where the message can name the variables.
   if (missing.length > 0) {
      throw new Error(
         `Missing Firebase configuration: ${missing.join(', ')}. ` +
            'Copy .env.example to .env.local and fill it in, or set the variables in the environment.'
      );
   }

   return {
      plugins: [react()],
      resolve: {tsconfigPaths: true},
      // host: true so the dev server is reachable from Docker and sandbox previews
      server: {host: true, port: 3000},
      preview: {host: true, port: 3000},
      build: {outDir: 'dist'}
   };
});
