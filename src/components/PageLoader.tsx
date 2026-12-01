import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { AacStarIcon } from './Icons';

interface PageLoaderProps {
  loadingLabel: string;
  tagline: string;
  onComplete: () => void;
}

export const PageLoader: React.FC<PageLoaderProps> = ({
  loadingLabel,
  tagline,
  onComplete,
}) => {
  const [progress, setProgress] = useState(0);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setProgress(100);
      setVisible(false);
      onComplete();
      return;
    }

    let rafId = 0;
    const startTime = performance.now();
    const duration = 420;

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const ratio = Math.min(1, elapsed / duration);
      const eased = 1 - Math.pow(1 - ratio, 3);
      const val = Math.round(eased * 100);
      setProgress(val);
      if (ratio < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setTimeout(() => {
          setVisible(false);
          onComplete();
        }, 80);
      }
    };

    rafId = requestAnimationFrame(tick);

    // Fail-safe timeout guarantees the loader never gets stuck on any device
    const failSafe = setTimeout(() => {
      cancelAnimationFrame(rafId);
      setProgress(100);
      setVisible(false);
      onComplete();
    }, 900);

    return () => {
      cancelAnimationFrame(rafId);
      clearTimeout(failSafe);
    };
  }, [onComplete]);

  const formattedCount = String(progress).padStart(3, '0');

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ y: 0 }}
          exit={{ y: '-100%', transition: { duration: 0.45, ease: [0.16, 1, 0.3, 1] } }}
          className="fixed inset-0 z-[140] flex flex-col items-center justify-center gap-8 p-6 bg-[#0a0a0a] text-white rounded-b-[2rem] pointer-events-auto"
          role="status"
          aria-live="polite"
        >
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="flex flex-col items-center gap-4 text-center"
          >
            <div className="inline-flex items-center gap-2.5 font-semibold text-2xl sm:text-3xl tracking-tight">
              <AacStarIcon className="w-7 h-7 text-[#cf8047] shrink-0" />
              <span>AAC Royal Art Creation</span>
            </div>
            <p className="max-w-[32ch] text-sm leading-relaxed text-white/65">
              {tagline}
            </p>
          </motion.div>

          <div className="w-[min(22rem,78vw)] flex flex-col gap-3">
            <div className="w-full h-[2px] bg-white/15 overflow-hidden rounded-sm">
              <div
                className="h-full transition-[width] duration-75 ease-out"
                style={{
                  width: `${progress}%`,
                  background: 'linear-gradient(90deg, #cf8047, #97501f)',
                  boxShadow: '0 0 12px rgba(207, 128, 71, 0.65)',
                }}
              />
            </div>
            <div className="flex items-center justify-between text-xs font-medium tracking-wide text-white/55">
              <span>{loadingLabel}</span>
              <span className="tabular-nums text-white/90">{formattedCount}</span>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
