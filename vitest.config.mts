import {defineConfig} from 'vitest/config';

export default defineConfig({
   resolve: {tsconfigPaths: true},
   test: {
      environment: 'node',
      include: ['src/**/*.test.ts'],
      // The calendar helpers read local time and the app is Warsaw-only, so the suite runs in that zone.
      env: {TZ: 'Europe/Warsaw'}
   }
});
