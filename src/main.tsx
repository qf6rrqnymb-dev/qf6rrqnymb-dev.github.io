import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import './index.css';
import App from './App.tsx';
import { ThemeProvider } from './hooks/ThemeContext';

const rootEl = document.getElementById('root');
if (!rootEl) {
  // Fail fast — index.html is ours, so a missing #root means the shell is broken.
  throw new Error('#root element not found in index.html');
}

// One shared QueryClient — logout calls queryClient.clear() (App.tsx) so no
// stale data from the previous account lingers in cache after switching users.
export const queryClient = new QueryClient();

createRoot(rootEl).render(
  <StrictMode>
    {/* HashRouter (not BrowserRouter): GitHub Pages user site has no server-side
        rewrite for client-side routes, and hash routes never hit the server on
        refresh. This is why Supabase auth MUST use PKCE (see lib/supabase.ts) —
        implicit flow's #access_token would collide with this router. */}
    <HashRouter>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider>
          <App />
        </ThemeProvider>
      </QueryClientProvider>
    </HashRouter>
  </StrictMode>,
);
