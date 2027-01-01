import '@fontsource/bricolage-grotesque/500.css';
import '@fontsource/bricolage-grotesque/600.css';
import '@fontsource/bricolage-grotesque/700.css';
import '@fontsource/plus-jakarta-sans/400.css';
import '@fontsource/plus-jakarta-sans/500.css';
import '@fontsource/plus-jakarta-sans/600.css';
import '@fontsource/plus-jakarta-sans/700.css';
import '@fontsource/oxanium/400.css';
import '@fontsource/oxanium/500.css';
import '@fontsource/oxanium/600.css';
import '@fontsource/oxanium/700.css';

import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import {initPWAInstallListener} from './hooks/usePWAInstall';
import {hydrateCachedTheme} from './theme/themes';

// Hydrate last selected theme synchronously before first render (zero flash)
hydrateCachedTheme();

// Capture beforeinstallprompt immediately so the top-bar Install button can trigger it directly
initPWAInstallListener();

// Unregister any stale service workers during development so @vite/client stays clean.
// Production SW registration & lifecycle management are handled exclusively by useAppUpdate.
if (!import.meta.env.PROD && typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
  navigator.serviceWorker.getRegistrations().then((regs) => {
    for (const reg of regs) {
      reg.unregister().catch(() => {});
    }
  });
}

createRoot(document.getElementById('root')!).render(<App />);
