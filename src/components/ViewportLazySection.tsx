import React, { Suspense, useEffect, useRef, useState } from 'react';

interface ViewportLazySectionProps {
  id?: string;
  minHeight?: string;
  rootMargin?: string;
  children: React.ReactNode;
}

/**
 * Defers downloading and mounting heavy below-the-fold lazy chunks (e.g. Three.js,
 * Recharts dashboards) until the user scrolls near the section, reducing mobile TBT,
 * initial payload, and main-thread work. Also activates immediately when targeted by
 * an anchor hash/scroll navigation.
 */
export const ViewportLazySection: React.FC<ViewportLazySectionProps> = ({
  id,
  minHeight = '320px',
  rootMargin = '420px 0px',
  children,
}) => {
  const hostRef = useRef<HTMLDivElement>(null);
  const [shouldRender, setShouldRender] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    if (id && window.location.hash === `#${id}`) return true;
    return !('IntersectionObserver' in window);
  });

  useEffect(() => {
    if (shouldRender) return;
    const el = hostRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShouldRender(true);
          observer.disconnect();
        }
      },
      { rootMargin }
    );

    observer.observe(el);

    const handleHashChange = () => {
      if (id && window.location.hash === `#${id}`) {
        setShouldRender(true);
        observer.disconnect();
      }
    };
    window.addEventListener('hashchange', handleHashChange);

    return () => {
      observer.disconnect();
      window.removeEventListener('hashchange', handleHashChange);
    };
  }, [id, rootMargin, shouldRender]);

  return (
    <div ref={hostRef} id={shouldRender ? undefined : id} style={shouldRender ? undefined : { minHeight }}>
      {shouldRender ? (
        <Suspense fallback={<div className="bg-[#070710]" style={{ minHeight }} aria-hidden="true" />}>
          {children}
        </Suspense>
      ) : (
        <div className="bg-[#070710]" style={{ minHeight }} aria-hidden="true" />
      )}
    </div>
  );
};
