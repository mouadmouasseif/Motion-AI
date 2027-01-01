import React, { useState } from 'react';
import { ArrowDownRight, ChevronDown } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useLanguage } from '../i18n/LanguageContext';
import { triggerHaptic } from '../utils/haptics';

type FaqFilter = 'all' | 'ecosystem' | 'integration' | 'roadmap';

interface FAQSectionProps {
  onContactClick?: () => void;
}

export const FAQSection: React.FC<FAQSectionProps> = ({ onContactClick }) => {
  const { t } = useLanguage();
  const [filter, setFilter] = useState<FaqFilter>('all');
  const [openId, setOpenId] = useState<string>('01');

  const items =
    filter === 'all'
      ? t.faq.items
      : t.faq.items.filter((item) => item.category === filter);

  const filterTabs: { id: FaqFilter; label: string }[] = [
    { id: 'all', label: t.faq.filterAll },
    { id: 'ecosystem', label: t.faq.categories.ecosystem },
    { id: 'integration', label: t.faq.categories.integration },
    { id: 'roadmap', label: t.faq.categories.roadmap },
  ];

  const handleContactJump = () => {
    triggerHaptic('tap');
    if (onContactClick) {
      onContactClick();
      return;
    }
    const el = document.getElementById('contact');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section
      id="faq"
      aria-label={t.faq.eyebrow}
      className="relative py-20 sm:py-28 border-t border-white/10 bg-[#070710]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left Column: Editorial Heading + Topic Filter + Contact Escalation */}
          <div className="lg:col-span-5 lg:sticky lg:top-24">
            <p className="text-xs font-medium tracking-[0.2em] uppercase text-[#24D9FF] mb-3">
              {t.faq.eyebrow}
            </p>
            <h2 className="font-display text-3xl sm:text-5xl font-bold uppercase tracking-tight text-white leading-[1.02] text-balance">
              {t.faq.title}
            </h2>
            <p className="mt-4 text-sm sm:text-base text-slate-400 leading-relaxed max-w-md">
              {t.faq.subtitle}
            </p>

            {/* Category Filter Tabs */}
            <div
              role="tablist"
              aria-label={t.faq.eyebrow}
              className="mt-7 flex flex-wrap items-center gap-1.5"
            >
              {filterTabs.map((tab) => {
                const active = filter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => {
                      triggerHaptic('select');
                      setFilter(tab.id);
                      const nextList =
                        tab.id === 'all'
                          ? t.faq.items
                          : t.faq.items.filter((i) => i.category === tab.id);
                      if (nextList.length > 0 && !nextList.some((i) => i.id === openId)) {
                        setOpenId(nextList[0].id);
                      }
                    }}
                    className={`px-3.5 py-2 text-xs font-medium rounded-lg border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#24D9FF] ${
                      active
                        ? 'border-[#24D9FF]/60 bg-[#8D3CFF] text-white'
                        : 'border-white/10 bg-[#0D0E1B] text-slate-300 hover:text-white hover:border-white/25'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div className="mt-8 pt-6 border-t border-white/10">
              <button
                type="button"
                onClick={handleContactJump}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold tracking-wider uppercase text-white rounded-lg border border-white/15 hover:border-[#24D9FF]/60 bg-white/[0.03] hover:bg-white/[0.07] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#24D9FF]"
              >
                <span>{t.faq.ctaLabel}</span>
                <ArrowDownRight className="w-4 h-4 text-[#24D9FF]" />
              </button>
            </div>
          </div>

          {/* Right Column: Accessible Accordion Items */}
          <div className="lg:col-span-7 space-y-3">
            {items.map((item) => {
              const isOpen = openId === item.id;
              const panelId = `faq-panel-${item.id}`;
              const triggerId = `faq-trigger-${item.id}`;

              return (
                <div
                  key={item.id}
                  className={`rounded-2xl border transition-colors ${
                    isOpen
                      ? 'border-[#24D9FF]/35 bg-[#0D0E1B]'
                      : 'border-white/10 bg-[#0D0E1B]/70 hover:border-white/20'
                  }`}
                >
                  <h3>
                    <button
                      id={triggerId}
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => {
                        triggerHaptic('soft');
                        setOpenId(isOpen ? '' : item.id);
                      }}
                      className="w-full text-left px-5 sm:px-6 py-5 flex items-start justify-between gap-4 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#24D9FF] rounded-2xl"
                    >
                      <div className="flex items-start gap-4 min-w-0">
                        <span
                          className={`font-mono text-xs tabular-nums mt-1 shrink-0 ${
                            isOpen ? 'text-[#24D9FF]' : 'text-slate-400'
                          }`}
                        >
                          {item.id}
                        </span>
                        <div className="min-w-0">
                          <span className="block text-[11px] font-medium uppercase tracking-[0.16em] text-[#A96BFF] mb-1">
                            {t.faq.categories[item.category]}
                          </span>
                          <span className="font-display text-xl sm:text-2xl font-bold tracking-tight text-white leading-snug block">
                            {item.question}
                          </span>
                        </div>
                      </div>

                      <ChevronDown
                        className={`w-5 h-5 shrink-0 mt-1 transition-transform duration-200 ${
                          isOpen
                            ? 'rotate-180 text-[#24D9FF]'
                            : 'text-slate-400'
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                  </h3>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        id={panelId}
                        role="region"
                        aria-labelledby={triggerId}
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                        className="overflow-hidden"
                      >
                        <div className="px-5 sm:px-6 pb-6 pl-12 sm:pl-14 pt-0">
                          <p className="text-sm sm:text-base text-slate-300 leading-relaxed border-t border-white/8 pt-4">
                            {item.answer}
                          </p>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
