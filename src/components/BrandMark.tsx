import React, { useState } from 'react';
import { Activity, Compass, Flag, Globe, Smartphone, Timer, Trophy, WifiOff } from 'lucide-react';

interface BrandMarkProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'mark' | 'full';
}

export const BrandMark: React.FC<BrandMarkProps> = ({
  className = '',
  size = 'md',
  variant = 'mark',
}) => {
  const [imgError, setImgError] = useState(false);

  if (variant === 'full') {
    const fullDims =
      size === 'sm' ? 'h-9 w-auto' : size === 'lg' ? 'h-16 w-auto' : 'h-12 w-auto';

    if (!imgError) {
      return (
        <img
          src="/images/opt/logo-motion-ai.webp"
          alt="MOTION AI — Analyze. Improve. Win."
          width={448}
          height={314}
          decoding="async"
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className={`${fullDims} object-contain select-none ${className}`}
        />
      );
    }
  }

  const dims =
    size === 'sm' ? 'h-8 w-auto' : size === 'lg' ? 'h-14 w-auto' : 'h-10 w-auto';

  if (imgError) {
    return (
      <svg
        viewBox="0 0 64 52"
        fill="none"
        aria-hidden="true"
        className={`${dims} ${className}`}
      >
        <path
          d="M4 48V10L26 30L20 35L11 27V48H4ZM14 4L44 30V48L37 43V33L14 13V4ZM49 48V18L56 12V48H49ZM59 48V8L63 4V48H59Z"
          fill="currentColor"
        />
      </svg>
    );
  }

  return (
    <img
      src="/images/opt/motion-ai-mark.webp"
      alt="MOTION AI mark"
      width={160}
      height={95}
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setImgError(true)}
      className={`${dims} object-contain select-none ${className}`}
    />
  );
};

interface MouadMarkProps {
  className?: string;
}

export const MouadMark: React.FC<MouadMarkProps> = ({ className = 'h-7 w-7' }) => {
  const [imgError, setImgError] = useState(false);

  if (imgError) {
    return (
      <span className="font-display font-bold text-sm tracking-wider text-white">
        MM
      </span>
    );
  }

  return (
    <img
      src="/images/opt/logo-mouad.webp"
      alt="Mouad Mouasseif monogram"
      width={160}
      height={134}
      loading="lazy"
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setImgError(true)}
      className={`object-contain select-none ${className}`}
    />
  );
};

interface AvailabilityBadgeProps {
  label: string;
  accentHex?: string;
  compact?: boolean;
  className?: string;
}

export const AvailabilityBadge: React.FC<AvailabilityBadgeProps> = ({
  label,
  accentHex = '#FF6B1A',
  compact = false,
  className = '',
}) => {
  const hasOffline = /offline|hors ligne/i.test(label);
  const iconCls = compact ? 'w-3 h-3 shrink-0' : 'w-3.5 h-3.5 shrink-0';
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md border font-mono uppercase tracking-wider whitespace-nowrap shrink-0 ${
        compact ? 'px-2 py-0.5 text-[10px]' : 'px-2.5 py-1 text-[11px]'
      } ${className}`}
      style={{
        borderColor: `${accentHex}55`,
        backgroundColor: `${accentHex}14`,
        color: accentHex,
      }}
    >
      <Smartphone className={iconCls} aria-hidden="true" />
      <Globe className={iconCls} aria-hidden="true" />
      {hasOffline && <WifiOff className={iconCls} aria-hidden="true" />}
      <span className="text-white font-medium tracking-wide normal-case">{label}</span>
    </span>
  );
};

interface AppEmblemProps {
  slug: string;
  name?: string;
  accentHex: string;
  logoSrc?: string;
  logoSurface?: 'dark' | 'light' | 'badge';
  logoLayout?: 'icon' | 'horizontal';
  compact?: boolean;
  className?: string;
}

export const AppEmblem: React.FC<AppEmblemProps> = ({
  slug,
  name = 'Application',
  accentHex,
  logoSrc,
  logoLayout = 'icon',
  compact = false,
  className = '',
}) => {
  const [logoError, setLogoError] = useState(false);

  if (logoSrc && !logoError) {
    const imgSize =
      logoLayout === 'horizontal'
        ? compact
          ? 'h-9 w-auto max-w-[148px]'
          : 'h-11 sm:h-12 w-auto max-w-[200px]'
        : compact
          ? 'h-11 w-auto max-w-[100px]'
          : 'h-14 sm:h-16 w-auto max-w-[140px]';

    const logoDimsMap: Record<string, { w: number; h: number }> = {
      'basketmotion-ai': { w: 420, h: 297 },
      'rowmotion-ai': { w: 332, h: 88 },
      'rowmotion-race': { w: 338, h: 324 },
      'sailmotion-ai': { w: 420, h: 260 },
      'sailmotion-race': { w: 420, h: 242 },
    };
    const intrinsic = logoDimsMap[slug] ?? { w: 320, h: 160 };

    return (
      <div
        className={`inline-flex items-center justify-center shrink-0 bg-transparent border-0 p-0 ${className}`}
        style={{
          filter: `drop-shadow(0 0 14px ${accentHex}40)`,
        }}
      >
        <img
          src={logoSrc}
          alt={`${name} official logo`}
          width={intrinsic.w}
          height={intrinsic.h}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          onError={() => setLogoError(true)}
          className={`${imgSize} object-contain select-none`}
        />
      </div>
    );
  }

  const renderIcon = () => {
    switch (slug) {
      case 'rowmotion-ai':
        return <Activity className="w-5 h-5" style={{ color: accentHex }} />;
      case 'rowmotion-race':
        return <Timer className="w-5 h-5" style={{ color: accentHex }} />;
      case 'basketmotion-ai':
        return <Trophy className="w-5 h-5" style={{ color: accentHex }} />;
      case 'sailmotion-ai':
        return <Compass className="w-5 h-5" style={{ color: accentHex }} />;
      case 'sailmotion-race':
        return <Flag className="w-5 h-5" style={{ color: accentHex }} />;
      default:
        return <Activity className="w-5 h-5" style={{ color: accentHex }} />;
    }
  };

  return (
    <div
      className={`inline-flex items-center justify-center rounded-xl border border-white/12 bg-[#0D0E1B] shrink-0 ${
        className || 'w-12 h-12'
      }`}
      style={{
        boxShadow: `0 0 24px -6px ${accentHex}55`,
      }}
      aria-hidden="true"
    >
      {renderIcon()}
    </div>
  );
};

interface CampaignVisualProps {
  src: string;
  srcSet?: string;
  sizes?: string;
  alt: string;
  title?: string;
  accentHex?: string;
  className?: string;
  imgClassName?: string;
  scrim?: boolean;
  priority?: boolean;
  width?: number;
  height?: number;
}

export const CampaignVisual: React.FC<CampaignVisualProps> = ({
  src,
  srcSet,
  sizes,
  alt,
  title = 'MOTION AI',
  accentHex = '#8D3CFF',
  className = '',
  imgClassName = 'object-cover object-center',
  scrim = true,
  priority = false,
  width,
  height,
}) => {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`relative overflow-hidden bg-[#0D0E1B] flex flex-col items-center justify-center p-8 text-center border border-white/10 ${className}`}
        style={{
          backgroundImage: `radial-gradient(circle at 30% 30%, ${accentHex}26, transparent 60%), radial-gradient(circle at 75% 70%, rgba(36, 217, 255, 0.16), transparent 55%)`,
        }}
      >
        <BrandMark size="lg" className="text-white/80 mb-3" />
        <span className="font-display text-xl tracking-wider uppercase text-white/80">
          {title}
        </span>
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-[#070710] ${className}`}>
      <img
        src={src}
        srcSet={srcSet}
        sizes={sizes}
        alt={alt}
        width={width}
        height={height}
        loading={priority ? 'eager' : 'lazy'}
        decoding={priority ? 'sync' : 'async'}
        fetchPriority={priority ? 'high' : 'auto'}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={`w-full h-full ${imgClassName}`}
      />
      {scrim && (
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#070710] via-[#070710]/25 to-transparent"
          aria-hidden="true"
        />
      )}
    </div>
  );
};
