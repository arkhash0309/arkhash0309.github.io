import { existsSync } from 'node:fs';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Served from https://arkhash0309.github.io (a user page), so the base is '/'.
export default defineConfig({
  plugins: [react()],
  define: { __HAS_RESUME__: existsSync('public/resume.pdf') },
});
