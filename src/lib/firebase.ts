import { getApp, getApps, initializeApp, type FirebaseApp } from 'firebase/app';
import {
  getAnalytics,
  isSupported,
  logEvent,
  type Analytics,
} from 'firebase/analytics';

// Client Firebase web configuration provided by the project owner
export const firebaseConfig = {
  apiKey: 'AIzaSyD-Ek-CZbEM51ftNkcZ_PM0_zUPSYVfdoM',
  authDomain: 'motion-ai-9d961.firebaseapp.com',
  projectId: 'motion-ai-9d961',
  storageBucket: 'motion-ai-9d961.firebasestorage.app',
  messagingSenderId: '982117537154',
  appId: '1:982117537154:web:3874137f13632dac582b9b',
  measurementId: 'G-BTW0QH3FGC',
};

// Initialize Firebase once (prevents duplicate app errors on reload)
export const firebaseApp: FirebaseApp =
  getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

let analyticsInstance: Analytics | null = null;
let analyticsPromise: Promise<Analytics | null> | null = null;

export function initFirebaseAnalytics(): Promise<Analytics | null> {
  if (typeof window === 'undefined') {
    return Promise.resolve(null);
  }
  if (analyticsInstance) {
    return Promise.resolve(analyticsInstance);
  }
  if (!analyticsPromise) {
    analyticsPromise = isSupported()
      .then((supported) => {
        if (!supported) return null;
        analyticsInstance = getAnalytics(firebaseApp);
        return analyticsInstance;
      })
      .catch(() => null);
  }
  return analyticsPromise;
}

// Start Analytics initialization on client load
void initFirebaseAnalytics();

export function logAnalyticsEvent(
  eventName: string,
  params?: Record<string, string | number | boolean>
): void {
  void initFirebaseAnalytics().then((analytics) => {
    if (!analytics) return;
    try {
      logEvent(analytics, eventName, params);
    } catch {
      // Ignore blocked analytics beacons (e.g., ad blockers or offline mode)
    }
  });
}
