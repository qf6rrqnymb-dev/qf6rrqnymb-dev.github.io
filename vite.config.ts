import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Repo is a GitHub *user* page (qf6rrqnymb-dev.github.io), served at the domain root —
// no subpath, so base must be '/' (a project-page repo would need '/<repo-name>/').
export default defineConfig({
  base: '/',
  plugins: [react()],
});
