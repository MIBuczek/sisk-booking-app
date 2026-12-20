import react from '@vitejs/plugin-react';
import {defineConfig} from 'vite';

export default defineConfig({
   plugins: [react()],
   resolve: {tsconfigPaths: true},
   // host: true so the dev server is reachable from Docker and sandbox previews
   server: {host: true, port: 3000},
   preview: {host: true, port: 3000},
   build: {outDir: 'dist'}
});
