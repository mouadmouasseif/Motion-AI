import { useCallback, useEffect, useState } from 'react';
import { MotionConfig } from 'motion/react';
import { LanguageProvider, useLanguage } from './i18n/LanguageContext';
import { PerformanceSyncProvider } from './context/PerformanceSyncContext';
import { getLocalizedApplicationBySlug } from './i18n/translations';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { AboutSection } from './components/AboutSection';
import { Ecosystem3DSection } from './components/Ecosystem3DSection';
import { ApplicationShowcaseCarousel } from './components/ApplicationShowcaseCarousel';
import { ApplicationsSection } from './components/ApplicationsSection';
import { EcosystemComparisonMatrix } from './components/EcosystemComparisonMatrix';
import { TechnologySection } from './components/TechnologySection';
import { GlobalPerformanceMetricsSection } from './components/GlobalPerformanceMetricsSection';
import { WhyMotionSection } from './components/WhyMotionSection';
import { FounderSection } from './components/FounderSection';
import { FAQSection } from './components/FAQSection';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import { ApplicationDetailPage } from './components/ApplicationDetailPage';
import { FloatingTelemetryWidget } from './components/FloatingTelemetryWidget';
import { MotionTrailingCursor } from './components/MotionTrailingCursor';
import { PerfProfiler } from './components/PerfProfiler';
import { DevConsoleOverlay } from './components/DevConsoleOverlay';
import { OfflineIndicator } from './components/OfflineIndicator';
import { PartnersSection } from './components/PartnersSection';
import { logAnalyticsEvent } from './lib/firebase';

function MotionAiShell() {
  const { language, t } = useLanguage();
  const [pathname, setPathname] = useState<string>(() =>
    typeof window !== 'undefined' ? window.location.pathname : '/'
  );

  useEffect(() => {
    const handlePopState = () => {
      setPathname(window.location.pathname || '/');
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const appSlugMatch = pathname.match(/^\/apps\/([^/]+)\/?$/);
  const activeApplication = appSlugMatch
    ? getLocalizedApplicationBySlug(appSlugMatch[1], language)
    : undefined;

  useEffect(() => {
    const setMeta = (selector: string, content: string) => {
      const el = document.querySelector(selector);
      if (el) el.setAttribute('content', content);
    };
    const canonicalUrl =
      typeof window !== 'undefined'
        ? `${window.location.origin}${pathname}`
        : `https://motion-ai.vercel.app${pathname}`;
    const canonicalLink = document.querySelector('link[rel="canonical"]');
    if (canonicalLink) canonicalLink.setAttribute('href', canonicalUrl);

    if (activeApplication) {
      const nextTitle = `${activeApplication.name} | ${t.seo.appTitleSuffix}`;
      const nextDesc = `${activeApplication.name} (${activeApplication.categoryLabel}): ${activeApplication.summary} ${t.detail.developedBy}.`;
      document.title = nextTitle;
      setMeta('meta[name="description"]', nextDesc);
      setMeta('meta[property="og:title"]', nextTitle);
      setMeta('meta[property="og:description"]', nextDesc);
      setMeta('meta[property="og:url"]', canonicalUrl);
      setMeta('meta[property="og:image"]', activeApplication.heroImage);
      setMeta('meta[name="twitter:title"]', nextTitle);
      setMeta('meta[name="twitter:description"]', nextDesc);
      setMeta('meta[name="twitter:image"]', activeApplication.heroImage);
    } else {
      document.title = t.seo.defaultTitle;
      setMeta('meta[name="description"]', t.seo.defaultDescription);
      setMeta('meta[property="og:title"]', t.seo.defaultTitle);
      setMeta('meta[property="og:description"]', t.seo.defaultDescription);
      setMeta('meta[property="og:url"]', canonicalUrl);
      setMeta('meta[property="og:image"]', '/assets/aistudio/10_2e9863eb.png');
      setMeta('meta[name="twitter:title"]', t.seo.defaultTitle);
      setMeta('meta[name="twitter:description"]', t.seo.defaultDescription);
      setMeta('meta[name="twitter:image"]', '/assets/aistudio/10_2e9863eb.png');
    }

    logAnalyticsEvent('page_view', {
      page_path: pathname,
      page_title: document.title,
      language,
    });
  }, [activeApplication, language, pathname, t]);

  const navigateToRoute = useCallback((nextPath: string) => {
    if (window.location.pathname !== nextPath) {
      window.history.pushState({}, '', nextPath);
      setPathname(nextPath);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const navigateToHomeSection = useCallback((sectionId: string) => {
    const scrollToTarget = () => {
      if (sectionId === 'home') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      const el = document.getElementById(sectionId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    };

    if (window.location.pathname !== '/') {
      window.history.pushState({}, '', '/');
      setPathname('/');
      window.setTimeout(scrollToTarget, 60);
    } else {
      scrollToTarget();
    }
  }, []);

  const handleSelectApp = useCallback(
    (slug: string) => {
      navigateToRoute(`/apps/${slug}`);
    },
    [navigateToRoute]
  );

  return (
    <div className="min-h-screen bg-[#070710] text-slate-100 flex flex-col">
      <Navbar
        currentPath={pathname}
        onNavigateHomeSection={navigateToHomeSection}
        onNavigateRoute={navigateToRoute}
      />

      {activeApplication ? (
        <ApplicationDetailPage
          application={activeApplication}
          onBackHome={() => navigateToHomeSection('applications')}
          onSelectApp={handleSelectApp}
          onContactApp={() => navigateToHomeSection('contact')}
        />
      ) : (
        <main className="flex-1">
          <PerfProfiler id="HeroSection">
            <HeroSection
              onExploreApplications={() => navigateToHomeSection('applications')}
              onDiscoverMotion={() => navigateToHomeSection('ecosystem')}
              onSelectApp={handleSelectApp}
            />
          </PerfProfiler>
          <PerfProfiler id="AboutSection">
            <AboutSection />
          </PerfProfiler>
          <PerfProfiler id="Ecosystem3DSection">
            <Ecosystem3DSection onSelectApp={handleSelectApp} />
          </PerfProfiler>
          <PerfProfiler id="ApplicationShowcaseCarousel">
            <ApplicationShowcaseCarousel onSelectApp={handleSelectApp} />
          </PerfProfiler>
          <PerfProfiler id="ApplicationsSection">
            <ApplicationsSection onSelectApp={handleSelectApp} />
          </PerfProfiler>
          <EcosystemComparisonMatrix onSelectApp={handleSelectApp} />
          <PerfProfiler id="TechnologySection">
            <TechnologySection />
          </PerfProfiler>
          <PerfProfiler id="GlobalPerformanceMetricsSection">
            <GlobalPerformanceMetricsSection onSelectApp={handleSelectApp} />
          </PerfProfiler>
          <PartnersSection />
          <WhyMotionSection />
          <FounderSection onSelectApp={handleSelectApp} />
          <PerfProfiler id="FAQSection">
            <FAQSection onContactClick={() => navigateToHomeSection('contact')} />
          </PerfProfiler>
          <ContactSection />
        </main>
      )}

      <Footer
        onNavigateHomeSection={navigateToHomeSection}
        onSelectApp={handleSelectApp}
      />

      <FloatingTelemetryWidget />
      <MotionTrailingCursor />
      <DevConsoleOverlay />
      <OfflineIndicator />
    </div>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <LanguageProvider>
        <PerformanceSyncProvider>
          <MotionAiShell />
        </PerformanceSyncProvider>
      </LanguageProvider>
    </MotionConfig>
  );
}
