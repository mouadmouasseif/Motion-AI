import React, { useEffect, useRef, useState } from 'react';

const TRAIL_COUNT = 5;

/**
 * Stylized GPU-composited trailing cyan reticle and kinetic motion-capture wake.
 * Active only on fine-pointer devices when prefers-reduced-motion is not enabled.
 */
export const MotionTrailingCursor: React.FC = () => {
  const [enabled, setEnabled] = useState(false);

  const glowRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const trailRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const pointerQuery = window.matchMedia('(pointer: fine)');
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

    const syncCapabilities = () => {
      setEnabled(pointerQuery.matches && !motionQuery.matches);
    };
    syncCapabilities();

    pointerQuery.addEventListener('change', syncCapabilities);
    motionQuery.addEventListener('change', syncCapabilities);
    return () => {
      pointerQuery.removeEventListener('change', syncCapabilities);
      motionQuery.removeEventListener('change', syncCapabilities);
    };
  }, []);

  useEffect(() => {
    if (!enabled) return;

    const target = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    const ringPos = { x: target.x, y: target.y };
    const glowPos = { x: target.x, y: target.y };
    const trail = Array.from({ length: TRAIL_COUNT }, () => ({
      x: target.x,
      y: target.y,
    }));

    let visible = false;
    let interactiveHover = false;
    let isPressed = false;
    let prevTime = performance.now();
    let rafId = 0;

    const setVisibility = (show: boolean) => {
      visible = show;
      const opacity = show ? '1' : '0';
      if (glowRef.current) glowRef.current.style.opacity = show ? '0.65' : '0';
      if (ringRef.current) ringRef.current.style.opacity = opacity;
      trailRefs.current.forEach((node, idx) => {
        if (!node) return;
        node.style.opacity = show ? String(0.55 - idx * 0.09) : '0';
      });
    };

    const isInteractiveTarget = (el: EventTarget | null): boolean => {
      if (!(el instanceof Element)) return false;
      return Boolean(
        el.closest(
          'a, button, input, textarea, select, [role="button"], [role="tab"], canvas'
        )
      );
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType && e.pointerType !== 'mouse') return;
      target.x = e.clientX;
      target.y = e.clientY;
      interactiveHover = isInteractiveTarget(e.target);
      if (!visible) setVisibility(true);
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType && e.pointerType !== 'mouse') return;
      isPressed = true;
    };

    const onPointerUp = () => {
      isPressed = false;
    };

    const onPointerLeave = () => {
      setVisibility(false);
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true });
    document.addEventListener('mouseleave', onPointerLeave);
    window.addEventListener('blur', onPointerLeave);

    const tick = (now: number) => {
      const dt = Math.min((now - prevTime) / 1000, 0.05);
      prevTime = now;

      // Exponential smoothing independent of refresh rate
      const ringAlpha = 1 - Math.exp(-18 * dt);
      const glowAlpha = 1 - Math.exp(-9 * dt);
      const trailAlpha = 1 - Math.exp(-22 * dt);

      const dx = target.x - ringPos.x;
      const dy = target.y - ringPos.y;
      const velocity = Math.min(Math.hypot(dx, dy) / 28, 1);

      ringPos.x += dx * ringAlpha;
      ringPos.y += dy * ringAlpha;

      glowPos.x += (target.x - glowPos.x) * glowAlpha;
      glowPos.y += (target.y - glowPos.y) * glowAlpha;

      // Update sequential trailing motion-capture nodes
      for (let i = 0; i < TRAIL_COUNT; i++) {
        const leader = i === 0 ? ringPos : trail[i - 1];
        trail[i].x += (leader.x - trail[i].x) * (trailAlpha * (0.95 - i * 0.1));
        trail[i].y += (leader.y - trail[i].y) * (trailAlpha * (0.95 - i * 0.1));

        const node = trailRefs.current[i];
        if (node) {
          const scale = (1 - i * 0.15) * (0.7 + velocity * 0.45);
          node.style.transform = `translate3d(${trail[i].x}px, ${trail[i].y}px, 0) translate(-50%, -50%) scale(${scale.toFixed(3)})`;
        }
      }

      if (glowRef.current) {
        const glowScale = interactiveHover ? 1.2 : 1 + velocity * 0.18;
        glowRef.current.style.transform = `translate3d(${glowPos.x}px, ${glowPos.y}px, 0) translate(-50%, -50%) scale(${glowScale.toFixed(3)})`;
      }

      if (ringRef.current) {
        const baseScale = isPressed ? 0.82 : interactiveHover ? 1.32 : 1;
        const stretchX = baseScale + velocity * 0.16;
        const stretchY = Math.max(0.75, baseScale - velocity * 0.08);
        const angleRad = velocity > 0.08 ? Math.atan2(dy, dx) : 0;

        ringRef.current.style.transform = `translate3d(${ringPos.x}px, ${ringPos.y}px, 0) translate(-50%, -50%) rotate(${angleRad.toFixed(3)}rad) scale(${stretchX.toFixed(3)}, ${stretchY.toFixed(3)})`;
        ringRef.current.style.borderColor = interactiveHover
          ? 'rgba(36, 217, 255, 0.92)'
          : 'rgba(36, 217, 255, 0.58)';
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      document.removeEventListener('mouseleave', onPointerLeave);
      window.removeEventListener('blur', onPointerLeave);
    };
  }, [enabled]);

  if (!enabled) {
    return null;
  }

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[60] overflow-hidden"
    >
      {/* Subtle ambient cyan radial glow following pointer */}
      <div
        ref={glowRef}
        style={{
          opacity: 0,
          background:
            'radial-gradient(circle, rgba(36,217,255,0.18) 0%, rgba(141,60,255,0.08) 42%, rgba(7,7,16,0) 72%)',
          willChange: 'transform, opacity',
        }}
        className="absolute top-0 left-0 w-36 h-36 rounded-full transition-opacity duration-200"
      />

      {/* Sequential kinetic trailing nodes */}
      {Array.from({ length: TRAIL_COUNT }).map((_, idx) => (
        <div
          key={idx}
          ref={(el) => {
            trailRefs.current[idx] = el;
          }}
          style={{
            opacity: 0,
            backgroundColor: idx % 2 === 0 ? '#24D9FF' : '#8D3CFF',
            boxShadow:
              idx % 2 === 0
                ? '0 0 10px rgba(36,217,255,0.65)'
                : '0 0 10px rgba(141,60,255,0.55)',
            willChange: 'transform, opacity',
          }}
          className="absolute top-0 left-0 w-1.5 h-1.5 rounded-full transition-opacity duration-200"
        />
      ))}

      {/* Stylized velocity-responsive cyan reticle ring */}
      <div
        ref={ringRef}
        style={{
          opacity: 0,
          borderColor: 'rgba(36, 217, 255, 0.58)',
          boxShadow:
            '0 0 18px rgba(36, 217, 255, 0.35), inset 0 0 8px rgba(141, 60, 255, 0.22)',
          willChange: 'transform, opacity',
        }}
        className="absolute top-0 left-0 w-8 h-8 rounded-full border transition-[opacity,border-color] duration-150"
      />
    </div>
  );
};
