import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Vite configuration for a React-only single page app.
// No backend, no server-side code — everything runs in the browser.
export default defineConfig({
  plugins: [react()],
  build: {
    // Plotly is large; raise the warning limit so the build output stays clean.
    chunkSizeWarningLimit: 4000,
  },
});
