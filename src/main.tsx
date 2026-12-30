import {createRoot} from 'react-dom/client';
import './lib/firebase.ts';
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
