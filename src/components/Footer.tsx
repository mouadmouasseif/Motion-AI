import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { FOUNDER_WEBSITE } from '../data/ecosystem';
import { useLanguage } from '../i18n/LanguageContext';
import { getApplications } from '../i18n/translations';
import { BrandMark, MouadMark } from './BrandMark';

interface FooterProps {
  onNavigateHomeSection: (sectionId: string) => void;
  onSelectApp: (slug: string) => void;
}

export const Footer: React.FC<FooterProps> = ({
  onNavigateHomeSection,
  onSelectApp,
}) => {
  const { language, t } = useLanguage();
  const applications = getApplications(language);
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-white/10 bg-[#070710] pt-16 pb-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-white/10">
          <div className="md:col-span-5">
            <button
              type="button"
              onClick={() => onNavigateHomeSection('home')}
              className="inline-flex items-center hover:opacity-90 transition-opacity cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#24D9FF] rounded"
              aria-label="MOTION AI Home"
            >
              <BrandMark variant="full" size="md" />
            </button>

            <p className="mt-4 text-sm text-slate-400 leading-relaxed max-w-sm">
              {t.footer.summary}
            </p>

            <div className="mt-6 pt-5 border-t border-white/10 max-w-sm flex items-center gap-3.5">
              <div className="p-2 rounded-lg border border-white/12 bg-[#0D0E1B] shrink-0">
                <MouadMark className="h-7 w-7" />
              </div>
              <div>
                <p className="text-sm font-semibold text-white tracking-wide">
                  {t.footer.developedBy}
                </p>
                <p className="text-xs text-slate-400 mt-0.5">
                  {t.footer.role}
                </p>
                <a
                  href={FOUNDER_WEBSITE}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs text-[#24D9FF] hover:text-white transition-colors mt-1"
                >
                  <span>mouadmouasseif.vercel.app</span>
                  <ArrowUpRight className="w-3 h-3" />
                </a>
              </div>
            </div>
          </div>

          <div className="md:col-span-3">
            <h3 className="font-display text-sm font-bold uppercase tracking-[0.16em] text-slate-300 mb-4">
              {t.footer.quickLinksTitle}
            </h3>
            <ul className="space-y-2.5 text-sm text-slate-400">
              {[
                { label: t.nav.home, id: 'home' },
                { label: t.nav.ecosystem, id: 'ecosystem' },
                { label: t.nav.applications, id: 'applications' },
                { label: language === 'fr' ? 'Comparatif' : 'Compare Apps', id: 'comparison' },
                { label: t.nav.technology, id: 'technology' },
                { label: language === 'fr' ? 'Partenaires' : 'Partners', id: 'partners' },
                { label: t.footer.aboutFounderLink, id: 'founder' },
                { label: 'FAQ', id: 'faq' },
                { label: t.nav.contact, id: 'contact' },
              ].map((link) => (
                <li key={link.id}>
                  <button
                    type="button"
                    onClick={() => onNavigateHomeSection(link.id)}
                    className="hover:text-white transition-colors cursor-pointer"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-4">
            <h3 className="font-display text-sm font-bold uppercase tracking-[0.16em] text-slate-300 mb-4">
              {t.footer.applicationsTitle}
            </h3>
            <ul className="space-y-2.5 text-sm text-slate-400">
              {applications.map((app) => (
                <li key={app.id}>
                  <button
                    type="button"
                    onClick={() => onSelectApp(app.slug)}
                    className="inline-flex items-center gap-2 hover:text-white transition-colors cursor-pointer"
                  >
                    <span>{app.name}</span>
                    <span className="text-xs text-slate-400">
                      · {t.apps.sportLabels[app.sport]}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-400">
          <p>
            {t.footer.copyrightPrefix} {year} {t.footer.rightsReserved}{' '}
            {t.footer.foundedBy}{' '}
            <a
              href={FOUNDER_WEBSITE}
              target="_blank"
              rel="noopener noreferrer"
              className="text-slate-300 hover:text-[#24D9FF] font-medium transition-colors"
            >
              Mouad Mouasseif
            </a>
            .
          </p>
          <p className="tracking-[0.16em] uppercase text-slate-400">
            MOTION AI · ANALYZE. IMPROVE. WIN.
          </p>
        </div>
      </div>
    </footer>
  );
};
