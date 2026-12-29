import React from 'react';
import { WifiOff } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();
  const { language } = useLanguage();

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-4 left-4 z-[60] flex items-center gap-2 rounded-lg border border-[#FF6B1A]/50 bg-[#0D0E1B]/95 px-3.5 py-2 text-xs font-mono font-medium text-[#FF6B1A] shadow-xl backdrop-blur-md"
    >
      <WifiOff className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>
        {language === 'fr'
          ? 'Mode hors ligne — Données en cache actives'
          : 'Offline Mode — Using cached data'}
      </span>
    </div>
  );
};
