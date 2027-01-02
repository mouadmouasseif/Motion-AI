import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpRight, Cpu, Menu, Radio, Search, Sparkles, X } from 'lucide-react';
import { usePerformanceSync } from '../context/PerformanceSyncContext';
import { useLanguage } from '../i18n/LanguageContext';
import {
  getApplications,
  getTechnologyPillars,
  Language,
} from '../i18n/translations';
import { triggerHaptic } from '../utils/haptics';
import { BrandMark } from './BrandMark';
import { PWAInstallButton } from './PWAInstallButton';

interface NavbarProps {
  currentPath: string;
  onNavigateHomeSection: (sectionId: string) => void;
  onNavigateRoute: (path: string) => void;
}

interface SearchResultItem {
  id: string;
  kind: 'app' | 'tech';
  title: string;
  subtitle: string;
  accentHex: string;
  badge?: string;
  target: string;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentPath,
  onNavigateHomeSection,
  onNavigateRoute,
}) => {
  const { language, setLanguage, t } = useLanguage();
  const { isSynced, toggleSync } = usePerformanceSync();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const [query, setQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [searchPopoverOpen, setSearchPopoverOpen] = useState(false);
  const [highlightedIdx, setHighlightedIdx] = useState(0);

  const desktopSearchContainerRef = useRef<HTMLDivElement>(null);
  const desktopInputRef = useRef<HTMLInputElement>(null);
  const popoverInputRef = useRef<HTMLInputElement>(null);
  const mobileInputRef = useRef<HTMLInputElement>(null);

  const navItems = [
    { label: t.nav.home, sectionId: 'home' },
    { label: t.nav.ecosystem, sectionId: 'ecosystem' },
    { label: t.nav.applications, sectionId: 'applications' },
    { label: t.nav.technology, sectionId: 'technology' },
    { label: language === 'fr' ? 'Offres' : 'Pricing', sectionId: 'pricing' },
    { label: t.nav.about, sectionId: 'founder' },
    { label: t.nav.contact, sectionId: 'contact' },
  ];

  // Build localized searchable index of Applications + Technology Pillars + 3D Lab
  const searchIndex = useMemo<SearchResultItem[]>(() => {
    const apps = getApplications(language);
    const pillars = getTechnologyPillars(language);

    const appResults: SearchResultItem[] = apps.map((app) => ({
      id: `app-${app.slug}`,
      kind: 'app',
      title: app.name,
      subtitle: `${t.apps.sportLabels[app.sport]} · ${app.discipline}`,
      accentHex: app.accentHex,
      badge: app.shortTagline,
      target: `/apps/${app.slug}`,
    }));

    const techResults: SearchResultItem[] = pillars.map((pillar) => ({
      id: `tech-${pillar.index}`,
      kind: 'tech',
      title: `${pillar.index}. ${pillar.title}`,
      subtitle: pillar.focusAreas.join(' · '),
      accentHex: pillar.status === 'Core Focus' ? '#24D9FF' : '#8D3CFF',
      badge: t.apps.statusLabels[pillar.status],
      target: `tech-pillar-${pillar.index}`,
    }));

    const studioItem: SearchResultItem = {
      id: 'studio-3d',
      kind: 'tech',
      title: t.studio3d.eyebrow,
      subtitle: `${t.studio3d.scenes.core.tab} · ${t.studio3d.scenes.rowing.tab} · ${t.studio3d.scenes.basketball.tab} · ${t.studio3d.scenes.sailing.tab}`,
      accentHex: '#24D9FF',
      badge: '3D WebGL',
      target: 'studio-3d',
    };

    const metricsItem: SearchResultItem = {
      id: 'global-metrics',
      kind: 'tech',
      title: t.metrics.eyebrow,
      subtitle: `${t.metrics.tabs.rowing} · ${t.metrics.tabs.basketball} · ${t.metrics.tabs.sailing}`,
      accentHex: '#8D3CFF',
      badge: 'Recharts',
      target: 'metrics',
    };

    const comparisonItem: SearchResultItem = {
      id: 'comparison-matrix',
      kind: 'tech',
      title: language === 'fr' ? 'Comparatif écosystème' : 'Ecosystem Comparison',
      subtitle: 'RowMotion · BasketMotion · SailMotion',
      accentHex: '#24D9FF',
      badge: 'Matrix',
      target: 'comparison',
    };

    const partnersItem: SearchResultItem = {
      id: 'partners-section',
      kind: 'tech',
      title: language === 'fr' ? 'Fédérations & Clubs' : 'Partners & Test Data',
      subtitle: 'FRMAVIRON · FRM Voile · FUS · MSR · AS Salé',
      accentHex: '#FF6B1A',
      badge: 'Clubs',
      target: 'partners',
    };

    return [...appResults, ...techResults, studioItem, metricsItem, comparisonItem, partnersItem];
  }, [language, t]);

  const filteredResults = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) {
      // Show top featured quick picks when focused with empty query
      return searchIndex.slice(0, 6);
    }

    const apps = getApplications(language);
    const pillars = getTechnologyPillars(language);

    return searchIndex.filter((item) => {
      if (
        item.title.toLowerCase().includes(trimmed) ||
        item.subtitle.toLowerCase().includes(trimmed) ||
        (item.badge && item.badge.toLowerCase().includes(trimmed))
      ) {
        return true;
      }

      if (item.kind === 'app') {
        const slug = item.target.replace('/apps/', '');
        const app = apps.find((a) => a.slug === slug);
        if (app) {
          return (
            app.summary.toLowerCase().includes(trimmed) ||
            app.capabilities.some(
              (c) =>
                c.title.toLowerCase().includes(trimmed) ||
                c.description.toLowerCase().includes(trimmed)
            )
          );
        }
      }

      if (item.kind === 'tech' && item.id.startsWith('tech-')) {
        const idx = item.id.replace('tech-', '');
        const pillar = pillars.find((p) => p.index === idx);
        if (pillar) {
          return (
            pillar.summary.toLowerCase().includes(trimmed) ||
            pillar.focusAreas.some((area) => area.toLowerCase().includes(trimmed))
          );
        }
      }

      return false;
    });
  }, [query, searchIndex, language]);

  const showDropdown = searchFocused && (query.trim().length > 0 || filteredResults.length > 0);

  useEffect(() => {
    setHighlightedIdx(0);
  }, [query, language]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setSearchFocused(false);
    setSearchPopoverOpen(false);
  }, [currentPath]);

  // Close desktop dropdown / popover on outside pointer click
  useEffect(() => {
    const onPointerDown = (e: PointerEvent) => {
      if (
        desktopSearchContainerRef.current &&
        !desktopSearchContainerRef.current.contains(e.target as Node)
      ) {
        setSearchFocused(false);
        setSearchPopoverOpen(false);
      }
    };
    window.addEventListener('pointerdown', onPointerDown);
    return () => window.removeEventListener('pointerdown', onPointerDown);
  }, []);

  // Global "/" or Cmd/Ctrl+K shortcut to focus navbar search
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable);

      if ((e.key === '/' && !isTyping) || ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k')) {
        e.preventDefault();
        if (window.innerWidth >= 1536) {
          desktopInputRef.current?.focus();
          setSearchFocused(true);
        } else if (window.innerWidth >= 1024) {
          setSearchPopoverOpen(true);
          setSearchFocused(true);
          window.setTimeout(() => popoverInputRef.current?.focus(), 30);
        } else {
          setMobileOpen(true);
          window.setTimeout(() => mobileInputRef.current?.focus(), 40);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleNavClick = (sectionId: string) => {
    triggerHaptic('tap');
    setMobileOpen(false);
    onNavigateHomeSection(sectionId);
  };

  const handleSelectResult = (item: SearchResultItem) => {
    triggerHaptic('select');
    setQuery('');
    setSearchFocused(false);
    setSearchPopoverOpen(false);
    setMobileOpen(false);
    desktopInputRef.current?.blur();
    popoverInputRef.current?.blur();
    mobileInputRef.current?.blur();

    if (item.kind === 'app') {
      onNavigateRoute(item.target);
    } else {
      onNavigateHomeSection(item.target);
    }
  };

  const handleSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape') {
      setSearchFocused(false);
      setSearchPopoverOpen(false);
      e.currentTarget.blur();
      return;
    }
    if (filteredResults.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlightedIdx((prev) => (prev + 1) % filteredResults.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightedIdx(
        (prev) => (prev - 1 + filteredResults.length) % filteredResults.length
      );
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const chosen = filteredResults[highlightedIdx] ?? filteredResults[0];
      if (chosen) handleSelectResult(chosen);
    }
  };

  const appMatches = filteredResults.filter((r) => r.kind === 'app');
  const techMatches = filteredResults.filter((r) => r.kind === 'tech');

  const renderResultsList = () => {
    if (filteredResults.length === 0) {
      return (
        <div className="px-4 py-6 text-center text-xs text-slate-400">
          {t.nav.searchEmpty}
        </div>
      );
    }

    let runningIndex = -1;

    const renderGroup = (label: string, items: SearchResultItem[]) => {
      if (items.length === 0) return null;
      return (
        <div className="py-1.5">
          <p className="px-3.5 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-400">
            {label}
          </p>
          {items.map((item) => {
            runningIndex += 1;
            const isHighlighted = runningIndex === highlightedIdx;
            const itemIndex = runningIndex;
            return (
              <button
                key={item.id}
                type="button"
                onMouseEnter={() => setHighlightedIdx(itemIndex)}
                onClick={() => handleSelectResult(item)}
                className={`w-full text-left px-3.5 py-2.5 flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                  isHighlighted ? 'bg-[#121426]' : 'hover:bg-[#121426]/70'
                }`}
              >
                <div className="flex items-start gap-2.5 min-w-0">
                  {item.kind === 'app' ? (
                    <Sparkles
                      className="w-3.5 h-3.5 mt-0.5 shrink-0"
                      style={{ color: item.accentHex }}
                      aria-hidden="true"
                    />
                  ) : (
                    <Cpu
                      className="w-3.5 h-3.5 mt-0.5 shrink-0"
                      style={{ color: item.accentHex }}
                      aria-hidden="true"
                    />
                  )}
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-white truncate">
                      {item.title}
                    </p>
                    <p className="text-[11px] text-slate-400 truncate mt-0.5">
                      {item.subtitle}
                    </p>
                  </div>
                </div>
                <ArrowUpRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              </button>
            );
          })}
        </div>
      );
    };

    return (
      <div className="max-h-80 overflow-y-auto divide-y divide-white/8">
        {renderGroup(t.nav.searchAppsGroup, appMatches)}
        {renderGroup(t.nav.searchTechGroup, techMatches)}
      </div>
    );
  };

  const renderLanguageSwitch = (compact = false) => (
    <div
      role="group"
      aria-label={t.nav.languageLabel}
      className={`inline-flex items-center p-0.5 rounded-lg border border-white/12 bg-[#0D0E1B]/90 shrink-0 ${
        compact ? 'w-full justify-between' : ''
      }`}
    >
      {(['en', 'fr'] as Language[]).map((code) => {
        const active = language === code;
        return (
          <button
            key={code}
            type="button"
            onClick={() => {
              triggerHaptic('select');
              setLanguage(code);
            }}
            aria-pressed={active}
            className={`${
              compact ? 'flex-1 py-2' : 'px-2 py-1'
            } text-[10px] font-semibold uppercase tracking-wider rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#24D9FF] ${
              active
                ? 'bg-[#8D3CFF] text-white shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            {code.toUpperCase()}
          </button>
        );
      })}
    </div>
  );

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-colors duration-200 ${
        scrolled || mobileOpen
          ? 'bg-[#070710]/92 backdrop-blur-md border-b border-white/10'
          : 'bg-transparent border-b border-transparent'
      }`}
    >
      <div className="max-w-[1440px] mx-auto px-3 sm:px-5 lg:px-6 xl:px-8 h-16 flex items-center justify-between gap-2 xl:gap-4">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={() => {
            triggerHaptic('tap');
            onNavigateRoute('/');
          }}
          className="inline-flex items-center gap-2 text-white hover:opacity-90 transition-opacity whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#24D9FF] rounded-md py-1"
          aria-label="MOTION AI Home"
        >
          <BrandMark size="sm" />
          <span className="font-display text-base sm:text-lg xl:text-xl font-bold tracking-[0.1em] uppercase">
            MOTION AI
          </span>
        </button>

        {/* Zone 2: Clean single-line text navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-3 xl:gap-4 2xl:gap-5 text-[12px] xl:text-[13px] font-medium text-slate-300 min-w-0"
        >
          {navItems.map((item) => (
            <button
              key={item.sectionId}
              type="button"
              onClick={() => handleNavClick(item.sectionId)}
              className="relative py-1 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#24D9FF] rounded group"
            >
              <span>{item.label}</span>
              <span
                aria-hidden="true"
                className="absolute inset-x-0 -bottom-0.5 h-[2px] scale-x-0 group-hover:scale-x-100 transition-transform duration-200 origin-left bg-gradient-to-r from-[#8D3CFF] to-[#24D9FF]"
              />
            </button>
          ))}
        </nav>

        {/* Zone 3: Desktop Search + Controls + Language Switcher + CTA + Mobile Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {/* Desktop Ecosystem Search: inline on 2xl+, compact popover button on lg–xl */}
          <div ref={desktopSearchContainerRef} className="relative hidden lg:block">
            {/* Compact trigger for lg–xl screens (prevents navbar right-edge overflow) */}
            <button
              type="button"
              onClick={() => {
                triggerHaptic('soft');
                setSearchPopoverOpen((prev) => {
                  const next = !prev;
                  setSearchFocused(next);
                  if (next) {
                    window.setTimeout(() => popoverInputRef.current?.focus(), 30);
                  }
                  return next;
                });
              }}
              aria-expanded={searchPopoverOpen}
              aria-label={t.nav.searchLabel}
              title={`${t.nav.searchLabel} (/)`}
              className={`2xl:hidden inline-flex items-center justify-center w-8 h-8 rounded-lg border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#24D9FF] ${
                searchPopoverOpen
                  ? 'border-[#24D9FF]/70 bg-[#121426] text-[#24D9FF]'
                  : 'border-white/12 bg-[#0D0E1B]/90 text-slate-300 hover:text-white hover:border-white/25'
              }`}
            >
              <Search className="w-3.5 h-3.5" aria-hidden="true" />
            </button>

            {searchPopoverOpen && (
              <div className="2xl:hidden absolute right-0 mt-2 w-80 sm:w-96 rounded-xl border border-white/15 bg-[#0B0C18] shadow-[0_24px_60px_-15px_rgba(36,217,255,0.28)] overflow-hidden z-50">
                <div className="p-2.5 border-b border-white/10">
                  <div className="relative flex items-center">
                    <Search
                      className="pointer-events-none absolute left-2.5 w-3.5 h-3.5 text-slate-400"
                      aria-hidden="true"
                    />
                    <input
                      ref={popoverInputRef}
                      type="search"
                      value={query}
                      onFocus={() => setSearchFocused(true)}
                      onChange={(e) => {
                        setQuery(e.target.value);
                        setSearchFocused(true);
                      }}
                      onKeyDown={handleSearchKeyDown}
                      placeholder={t.nav.searchPlaceholder}
                      aria-label={t.nav.searchLabel}
                      className="w-full pl-8 pr-7 py-1.5 text-xs text-white placeholder-slate-400 rounded-lg border border-white/12 bg-[#0D0E1B] focus:outline-none focus:border-[#24D9FF]/70"
                    />
                    {query && (
                      <button
                        type="button"
                        onClick={() => {
                          setQuery('');
                          popoverInputRef.current?.focus();
                        }}
                        aria-label={t.nav.searchClear}
                        className="absolute right-2 text-slate-400 hover:text-white cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
                {renderResultsList()}
              </div>
            )}

            {/* Full inline search bar on 2xl+ screens */}
            <div className="relative hidden 2xl:flex items-center w-48">
              <Search
                className="pointer-events-none absolute left-2.5 w-3.5 h-3.5 text-slate-400"
                aria-hidden="true"
              />
              <input
                ref={desktopInputRef}
                type="search"
                value={query}
                onFocus={() => setSearchFocused(true)}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setSearchFocused(true);
                }}
                onKeyDown={handleSearchKeyDown}
                placeholder={t.nav.searchPlaceholder}
                aria-label={t.nav.searchLabel}
                aria-expanded={showDropdown}
                className="w-full pl-8 pr-7 py-1.5 text-xs text-white placeholder-slate-400 rounded-lg border border-white/12 bg-[#0D0E1B]/95 focus:outline-none focus:border-[#24D9FF]/70 focus:ring-1 focus:ring-[#24D9FF]/40 transition-colors"
              />
              {query ? (
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    desktopInputRef.current?.focus();
                  }}
                  aria-label={t.nav.searchClear}
                  className="absolute right-2 text-slate-400 hover:text-white cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              ) : (
                <kbd
                  aria-hidden="true"
                  className="pointer-events-none absolute right-2 px-1.5 py-0.5 text-[10px] font-mono text-slate-400 border border-white/10 rounded bg-[#070710]"
                >
                  /
                </kbd>
              )}
            </div>

            {showDropdown && !searchPopoverOpen && (
              <div
                role="listbox"
                aria-label={t.nav.searchLabel}
                className="hidden 2xl:block absolute right-0 mt-2 w-96 rounded-xl border border-white/15 bg-[#0B0C18] shadow-[0_24px_60px_-15px_rgba(36,217,255,0.28)] overflow-hidden z-50"
              >
                {renderResultsList()}
              </div>
            )}
          </div>

          {/* Performance Sync Global Toggle: icon-only on lg, full label on xl+ */}
          <button
            type="button"
            onClick={() => {
              triggerHaptic('select');
              toggleSync();
            }}
            aria-pressed={isSynced}
            aria-label={t.nav.perfSyncLabel}
            title={t.nav.perfSyncLabel}
            className={`hidden md:inline-flex items-center justify-center gap-1.5 h-8 px-2 xl:px-2.5 text-[10px] font-mono font-semibold uppercase tracking-wider rounded-lg border transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#24D9FF] ${
              isSynced
                ? 'border-[#24D9FF]/80 bg-[#24D9FF]/15 text-[#24D9FF] shadow-[0_0_18px_-3px_rgba(36,217,255,0.65)]'
                : 'border-white/12 bg-[#0D0E1B]/90 text-slate-300 hover:text-white hover:border-white/25'
            }`}
          >
            <Radio
              className={`w-3.5 h-3.5 shrink-0 ${isSynced ? 'text-[#24D9FF]' : 'text-slate-400'}`}
              aria-hidden="true"
            />
            <span className="hidden xl:inline">
              {isSynced ? t.nav.perfSyncActive : t.nav.perfSyncIdle}
            </span>
          </button>

          <div className="hidden md:flex items-center">
            <PWAInstallButton />
          </div>

          <div className="hidden sm:flex items-center">
            {renderLanguageSwitch(false)}
          </div>

          <button
            type="button"
            onClick={() => handleNavClick('applications')}
            className="hidden xl:inline-flex items-center justify-center px-3 py-1.5 text-[11px] font-semibold tracking-wider uppercase text-white rounded-lg bg-[#8D3CFF] hover:bg-[#7A28F0] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#24D9FF] shadow-[0_0_24px_-4px_rgba(141,60,255,0.65)]"
          >
            {t.nav.cta}
          </button>

          {/* Mobile quick-search trigger */}
          <button
            type="button"
            onClick={() => {
              triggerHaptic('soft');
              setMobileOpen(true);
              window.setTimeout(() => mobileInputRef.current?.focus(), 40);
            }}
            aria-label={t.nav.searchLabel}
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-white/12 bg-[#0D0E1B]/80 text-slate-200 hover:text-white hover:border-white/25 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#24D9FF]"
          >
            <Search className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => {
              triggerHaptic('soft');
              setMobileOpen((prev) => !prev);
            }}
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-white/12 bg-[#0D0E1B]/80 text-slate-200 hover:text-white hover:border-white/25 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#24D9FF]"
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={mobileOpen ? t.nav.closeMenu : t.nav.openMenu}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Responsive Mobile Navigation Drawer + Mobile Search */}
      {mobileOpen && (
        <nav
          id="mobile-nav-drawer"
          aria-label="Mobile navigation"
          className="lg:hidden border-t border-white/10 bg-[#070710]/96 px-4 py-5 space-y-4"
        >
          {/* Mobile Search Bar */}
          <div>
            <div className="relative flex items-center">
              <Search
                className="pointer-events-none absolute left-3 w-4 h-4 text-slate-400"
                aria-hidden="true"
              />
              <input
                ref={mobileInputRef}
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={handleSearchKeyDown}
                placeholder={t.nav.searchPlaceholder}
                aria-label={t.nav.searchLabel}
                className="w-full pl-9 pr-8 py-2.5 text-sm text-white placeholder-slate-400 rounded-lg border border-white/15 bg-[#0D0E1B] focus:outline-none focus:border-[#24D9FF]"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label={t.nav.searchClear}
                  className="absolute right-2.5 text-slate-400 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {query.trim().length > 0 && (
              <div className="mt-2 rounded-xl border border-white/12 bg-[#0B0C18] overflow-hidden">
                {renderResultsList()}
              </div>
            )}
          </div>

          <div className="flex flex-col gap-1">
            {navItems.map((item) => (
              <button
                key={item.sectionId}
                type="button"
                onClick={() => handleNavClick(item.sectionId)}
                className="w-full text-left px-3 py-3 text-base font-medium text-slate-200 hover:text-white hover:bg-white/5 rounded-lg transition-colors cursor-pointer"
              >
                {item.label}
              </button>
            ))}
            <div className="pt-3 mt-2 border-t border-white/10 space-y-3">
              <button
                type="button"
                onClick={() => {
                  triggerHaptic('select');
                  toggleSync();
                }}
                aria-pressed={isSynced}
                className={`w-full py-2.5 px-4 text-xs font-mono font-semibold uppercase tracking-wider rounded-lg border flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                  isSynced
                    ? 'border-[#24D9FF]/80 bg-[#24D9FF]/15 text-[#24D9FF]'
                    : 'border-white/15 bg-[#0D0E1B] text-slate-200'
                }`}
              >
                <Radio className="w-4 h-4" aria-hidden="true" />
                <span>{isSynced ? t.nav.perfSyncActive : t.nav.perfSyncIdle}</span>
              </button>
              <PWAInstallButton compact />
              {renderLanguageSwitch(true)}
              <button
                type="button"
                onClick={() => handleNavClick('applications')}
                className="w-full py-3 px-4 text-sm font-semibold tracking-wider uppercase text-white rounded-lg bg-gradient-to-r from-[#8D3CFF] to-[#24D9FF]/90 cursor-pointer"
              >
                {t.nav.cta}
              </button>
            </div>
          </div>
        </nav>
      )}
    </header>
  );
};
