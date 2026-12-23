import {describe, expect, it} from 'vitest';
import {FIREBASE_ENV_KEYS, resolveFirebaseConfig} from 'utils/variables/firebase-config';

const completeEnv = {
   VITE_FIREBASE_API_KEY: 'api-key',
   VITE_FIREBASE_AUTH_DOMAIN: 'project.firebaseapp.com',
   VITE_FIREBASE_PROJECT_ID: 'project',
   VITE_FIREBASE_STORAGE_BUCKET: 'project.appspot.com',
   VITE_FIREBASE_MESSAGING_SENDER_ID: '1234567890',
   VITE_FIREBASE_APP_ID: '1:1234567890:web:abcdef'
};

describe('resolveFirebaseConfig', () => {
   it('maps every VITE_ variable to its Firebase field', () => {
      expect(resolveFirebaseConfig(completeEnv)).toEqual({
         apiKey: 'api-key',
         authDomain: 'project.firebaseapp.com',
         projectId: 'project',
         storageBucket: 'project.appspot.com',
         messagingSenderId: '1234567890',
         appId: '1:1234567890:web:abcdef'
      });
   });

   it('names every missing variable instead of booting half configured', () => {
      expect(() => resolveFirebaseConfig({})).toThrow(/VITE_FIREBASE_API_KEY/);
      expect(() => resolveFirebaseConfig({})).toThrow(/VITE_FIREBASE_APP_ID/);
      expect(() => resolveFirebaseConfig({})).toThrow(/\.env\.example/);
   });

   it('reports only the variables that are missing', () => {
      const {VITE_FIREBASE_PROJECT_ID, ...rest} = completeEnv;

      expect(VITE_FIREBASE_PROJECT_ID).toBe('project');
      expect(() => resolveFirebaseConfig(rest)).toThrow(/missing: VITE_FIREBASE_PROJECT_ID\./);
   });

   it('treats blank values as missing', () => {
      expect(() => resolveFirebaseConfig({...completeEnv, VITE_FIREBASE_APP_ID: '  '})).toThrow(
         /VITE_FIREBASE_APP_ID/
      );
   });

   it('trims surrounding whitespace', () => {
      const config = resolveFirebaseConfig({...completeEnv, VITE_FIREBASE_API_KEY: ' api-key '});

      expect(config.apiKey).toBe('api-key');
   });

   it('exposes the six env names it reads', () => {
      expect(Object.values(FIREBASE_ENV_KEYS)).toEqual(Object.keys(completeEnv));
   });
});
