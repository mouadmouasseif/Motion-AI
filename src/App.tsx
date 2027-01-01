import { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import { MotionConfig } from 'motion/react';
import { LanguageProvider, useLanguage } from './i18n/LanguageContext';
import { PerformanceSyncProvider } from './context/PerformanceSyncContext';
import { getLocalizedApplicationBySlug } from './i18n/translations';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { AboutSection } from './components/AboutSection';
import { ApplicationsSection } from './components/ApplicationsSection';
import { EcosystemComparisonMatrix } from './components/EcosystemComparisonMatrix';
import { TechnologySection } from './components/TechnologySection';
import { WhyMotionSection } from './components/WhyMotionSection';
import { FAQSection } from './components/FAQSection';
import { ContactSection, type ContactPrefillPayload } from './components/ContactSection';
import { Footer } from './components/Footer';
import { PerfProfiler } from './components/PerfProfiler';
import { OfflineIndicator } from './components/OfflineIndicator';
import { ViewportLazySection } from './components/ViewportLazySection';

const FloatingTelemetryWidget = lazy(() =>
  import('./components/FloatingTelemetryWidget').then((m) => ({
    default: m.FloatingTelemetryWidget,
  }))
);
const MotionTrailingCursor = lazy(() =>
  import('./components/MotionTrailingCursor').then((m) => ({
    default: m.MotionTrailingCursor,
  }))
);
const DevConsoleOverlay = lazy(() =>
  import('./components/DevConsoleOverlay').then((m) => ({
    default: m.DevConsoleOverlay,
  }))
);

const Ecosystem3DSection = lazy(() =>
  import('./components/Ecosystem3DSection').then((m) => ({
    default: m.Ecosystem3DSection,
  }))
);
const ApplicationShowcaseCarousel = lazy(() =>
  import('./components/ApplicationShowcaseCarousel').then((m) => ({
    default: m.ApplicationShowcaseCarousel,
  }))
);
const GlobalPerformanceMetricsSection = lazy(() =>
  import('./components/GlobalPerformanceMetricsSection').then((m) => ({
    default: m.GlobalPerformanceMetricsSection,
  }))
);
const OlympicRowingSection = lazy(() =>
  import('./components/OlympicRowingSection').then((m) => ({
    default: m.OlympicRowingSection,
  }))
);
const MoroccanBasketballSection = lazy(() =>
  import('./components/MoroccanBasketballSection').then((m) => ({
    default: m.MoroccanBasketballSection,
  }))
);
const PartnersSection = lazy(() =>
  import('./components/PartnersSection').then((m) => ({
    default: m.PartnersSection,
  }))
);
const FounderSection = lazy(() =>
  import('./components/FounderSection').then((m) => ({
    default: m.FounderSection,
  }))
);
const MonetizationSection = lazy(() =>
  import('./components/MonetizationSection').then((m) => ({
    default: m.MonetizationSection,
  }))
);
const ApplicationDetailPage = lazy(() =>
  import('./components/ApplicationDetailPage').then((m) => ({
    default: m.ApplicationDetailPage,
  }))
);

function SectionFallback() {
  return <div className="min-h-[240px] bg-[#070710]" aria-hidden="true" />;
}

function MotionAiShell() {
  const { language, t } = useLanguage();
  const [pathname, setPathname] = useState<string>(() =>
    typeof window !== 'undefined' ? window.location.pathname : '/'
  );
  const [prefillInquiry, setPrefillInquiry] =
    useState<ContactPrefillPayload | null>(null);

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
      setMeta('meta[property="og:image"]', '/images/opt/hero-ecosystem.webp');
      setMeta('meta[name="twitter:title"]', t.seo.defaultTitle);
      setMeta('meta[name="twitter:description"]', t.seo.defaultDescription);
      setMeta('meta[name="twitter:image"]', '/images/opt/hero-ecosystem.webp');
    }

    void import('./lib/firebase').then(({ logAnalyticsEvent }) => {
      logAnalyticsEvent('page_view', {
        page_path: pathname,
        page_title: document.title,
        language,
      });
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

  const handleSelectOfferInquiry = useCallback(
    (payload: { subject: string; message: string }) => {
      setPrefillInquiry({
        id: Date.now(),
        subject: payload.subject,
        message: payload.message,
      });
      navigateToHomeSection('contact');
    },
    [navigateToHomeSection]
  );

  return (
    <div className="min-h-screen bg-[#070710] text-slate-100 flex flex-col">
      <Navbar
        currentPath={pathname}
        onNavigateHomeSection={navigateToHomeSection}
        onNavigateRoute={navigateToRoute}
      />

      {activeApplication ? (
        <Suspense fallback={<SectionFallback />}>
          <ApplicationDetailPage
            application={activeApplication}
            onBackHome={() => navigateToHomeSection('applications')}
            onSelectApp={handleSelectApp}
            onContactApp={() => navigateToHomeSection('contact')}
          />
        </Suspense>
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
          <ViewportLazySection id="studio-3d" minHeight="540px">
            <PerfProfiler id="Ecosystem3DSection">
              <Ecosystem3DSection onSelectApp={handleSelectApp} />
            </PerfProfiler>
          </ViewportLazySection>
          <ViewportLazySection id="showcase" minHeight="520px">
            <PerfProfiler id="ApplicationShowcaseCarousel">
              <ApplicationShowcaseCarousel onSelectApp={handleSelectApp} />
            </PerfProfiler>
          </ViewportLazySection>
          <PerfProfiler id="ApplicationsSection">
            <ApplicationsSection onSelectApp={handleSelectApp} />
          </PerfProfiler>
          <EcosystemComparisonMatrix onSelectApp={handleSelectApp} />
          <PerfProfiler id="TechnologySection">
            <TechnologySection />
          </PerfProfiler>
          <ViewportLazySection id="metrics" minHeight="560px">
            <PerfProfiler id="GlobalPerformanceMetricsSection">
              <GlobalPerformanceMetricsSection onSelectApp={handleSelectApp} />
            </PerfProfiler>
          </ViewportLazySection>
          <ViewportLazySection id="olympic-rowing" minHeight="520px">
            <OlympicRowingSection />
          </ViewportLazySection>
          <ViewportLazySection id="moroccan-basketball-db" minHeight="520px">
            <MoroccanBasketballSection />
          </ViewportLazySection>
          <ViewportLazySection id="partners" minHeight="420px">
            <PartnersSection />
          </ViewportLazySection>
          <WhyMotionSection />
          <ViewportLazySection id="founder" minHeight="480px">
            <FounderSection onSelectApp={handleSelectApp} />
          </ViewportLazySection>
          <ViewportLazySection id="pricing" minHeight="520px">
            <MonetizationSection onSelectInquiry={handleSelectOfferInquiry} />
          </ViewportLazySection>
          <PerfProfiler id="FAQSection">
            <FAQSection onContactClick={() => navigateToHomeSection('contact')} />
          </PerfProfiler>
          <ContactSection prefillInquiry={prefillInquiry} />
        </main>
      )}

      <Footer
        onNavigateHomeSection={navigateToHomeSection}
        onSelectApp={handleSelectApp}
      />

      <Suspense fallback={null}>
        <FloatingTelemetryWidget />
        <MotionTrailingCursor />
        <DevConsoleOverlay />
      </Suspense>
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
