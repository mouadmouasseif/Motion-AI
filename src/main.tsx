import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

if (import.meta.env.DEV && typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
  navigator.serviceWorker
    .getRegistrations()
    .then((registrations) => {
      registrations.forEach((registration) => {
        void registration.unregister();
      });
    })
    .catch(() => {
      // Ignore cleanup errors in restricted browsing contexts
    });
}

createRoot(document.getElementById('root')!).render(<App />);

if (typeof window !== 'undefined') {
  const initAnalytics = () => {
    void import('./lib/firebase.ts');
  };
  const win = window as Window & {
    requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
  };
  if (typeof win.requestIdleCallback === 'function') {
    win.requestIdleCallback(initAnalytics, { timeout: 3000 });
  } else {
    window.setTimeout(initAnalytics, 1500);
  }
}
