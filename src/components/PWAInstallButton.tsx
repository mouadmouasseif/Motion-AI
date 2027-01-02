import React, { useState } from 'react';
import { Download, Share, X } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { triggerHaptic } from '../utils/haptics';

interface PWAInstallButtonProps {
  compact?: boolean;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  compact = false,
}) => {
  const { language } = useLanguage();
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  const label = language === 'fr' ? 'Installer' : 'Install';
  const fullLabel = language === 'fr' ? 'Installer l’application' : 'Install App';
  const iosLabel = language === 'fr' ? 'iOS' : 'iOS App';

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={async () => {
          triggerHaptic('tap');
          await install();
        }}
        aria-label={fullLabel}
        title={fullLabel}
        className={`inline-flex items-center justify-center gap-1.5 font-mono font-semibold uppercase tracking-wider rounded-lg border border-[#24D9FF]/50 bg-[#24D9FF]/10 hover:bg-[#24D9FF]/20 text-[#24D9FF] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#24D9FF] ${
          compact ? 'w-full py-2.5 px-4 text-xs' : 'px-2 py-1.5 text-[10px]'
        }`}
      >
        <Download className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>{compact ? fullLabel : label}</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => {
            triggerHaptic('tap');
            setShowIOSGuide(true);
          }}
          aria-label={fullLabel}
          title={fullLabel}
          className={`inline-flex items-center justify-center gap-1.5 font-mono font-semibold uppercase tracking-wider rounded-lg border border-white/15 bg-[#0D0E1B] hover:border-[#24D9FF]/50 text-slate-200 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#24D9FF] ${
            compact ? 'w-full py-2.5 px-4 text-xs' : 'px-2 py-1.5 text-[10px]'
          }`}
        >
          <Share className="w-3.5 h-3.5 text-[#24D9FF] shrink-0" aria-hidden="true" />
          <span>{compact ? (language === 'fr' ? 'Installer iOS' : 'Install on iOS') : iosLabel}</span>
        </button>

        {showIOSGuide && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label={language === 'fr' ? 'Installer sur iOS' : 'Install on iPhone / iPad'}
            className="fixed inset-0 z-[80] flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
            onClick={() => setShowIOSGuide(false)}
          >
            <div
              className="w-full max-w-sm rounded-2xl border border-white/15 bg-[#0D0E1B] p-6 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-3">
                <h3 className="font-display text-2xl font-bold uppercase text-white">
                  {language === 'fr'
                    ? 'Installer sur iPhone / iPad'
                    : 'Install on iPhone / iPad'}
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="Close"
                  className="p-1 text-slate-400 hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <ol className="mt-4 space-y-2.5 text-sm text-slate-300 list-decimal list-inside">
                {language === 'fr' ? (
                  <>
                    <li>
                      Touchez le bouton <strong className="text-white">Partager</strong> dans Safari.
                    </li>
                    <li>
                      Faites défiler et touchez{' '}
                      <strong className="text-white">Sur l’écran d’accueil</strong>.
                    </li>
                  </>
                ) : (
                  <>
                    <li>
                      Tap the <strong className="text-white">Share</strong> button in Safari’s toolbar.
                    </li>
                    <li>
                      Scroll down and tap{' '}
                      <strong className="text-white">Add to Home Screen</strong>.
                    </li>
                  </>
                )}
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-5 w-full rounded-lg bg-[#8D3CFF] hover:bg-[#7A28F0] py-2.5 text-xs font-semibold uppercase tracking-wider text-white transition-colors cursor-pointer"
              >
                {language === 'fr' ? 'Compris' : 'Got it'}
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};
