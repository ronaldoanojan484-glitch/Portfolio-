import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { AacStarIcon } from './Icons';
import { LangCode, LangPack } from '../data/i18n';

interface NavMenuOverlayProps {
  open: boolean;
  onClose: () => void;
  lang: LangCode;
  onSetLang: (lang: LangCode) => void;
  t: LangPack;
  clockText: string;
  onScrollTo: (id: string) => void;
  onOpenContact: () => void;
}

export const NavMenuOverlay: React.FC<NavMenuOverlayProps> = ({
  open,
  onClose,
  lang,
  onSetLang,
  t,
  clockText,
  onScrollTo,
  onOpenContact,
}) => {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const items = [
    { idx: '01', label: t.navHome, target: 'home' },
    { idx: '02', label: t.navServices, target: 'services' },
    { idx: '03', label: t.navPortfolio, target: 'works' },
    { idx: '04', label: t.navWedding, target: 'wedding' },
    { idx: '05', label: t.navPricing, target: 'pricing' },
    { idx: '06', label: 'FAQ', target: 'faq' },
  ];

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="fixed inset-0 z-[120] flex flex-col bg-[#0a0a0a] text-white overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-label="Site navigation"
        >
          <div className="shell flex items-center justify-between gap-3 px-4 py-4 sm:px-8 sm:py-6">
            <div className="inline-flex items-center gap-2 text-lg font-semibold">
              <AacStarIcon className="w-5 h-5 text-[#cf8047]" />
              <span>AAC Royal Art Creation</span>
            </div>

            <div className="flex items-center gap-2.5">
              <div
                className="inline-flex items-center p-1 rounded-[0.875rem] border border-white/15 bg-white/5"
                role="group"
                aria-label="Language selector"
              >
                {(['en', 'ta', 'si'] as LangCode[]).map((code) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => onSetLang(code)}
                    className={`min-h-[2.125rem] px-2.5 py-1 rounded-[0.625rem] text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      lang === code
                        ? 'accent-glow-btn text-white'
                        : 'text-white/65 hover:text-white'
                    }`}
                  >
                    {code === 'en' ? 'EN' : code === 'ta' ? 'தமிழ்' : 'සිංහල'}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={onClose}
                className="min-h-[2.625rem] inline-flex items-center gap-2 border border-white/20 rounded-[0.875rem] px-3.5 py-2 text-xs font-semibold uppercase tracking-wider text-white/85 hover:bg-white/10 transition-colors"
              >
                <X className="w-4 h-4" />
                <span>{t.closeBtn}</span>
              </button>
            </div>
          </div>

          <nav className="shell flex-1 flex flex-col justify-center px-4 py-6 sm:px-8" aria-label="Full screen navigation">
            <ul className="flex flex-col gap-1">
              {items.map((item, i) => (
                <li key={item.idx}>
                  <motion.button
                    type="button"
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.05 * i, duration: 0.35 }}
                    onClick={() => {
                      onClose();
                      onScrollTo(item.target);
                    }}
                    className="group w-full flex items-baseline gap-4 py-2 text-left text-2xl sm:text-5xl font-semibold tracking-tight"
                  >
                    <span className="text-sm font-medium text-white/35 group-hover:text-[#cf8047] transition-colors tabular-nums">
                      {item.idx}
                    </span>
                    <span className="text-white/80 group-hover:text-white transition-colors">
                      {item.label}
                    </span>
                  </motion.button>
                </li>
              ))}
              <li>
                <motion.button
                  type="button"
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3, duration: 0.35 }}
                  onClick={() => {
                    onClose();
                    onOpenContact();
                  }}
                  className="group w-full flex items-baseline gap-4 py-2 text-left text-2xl sm:text-5xl font-semibold tracking-tight"
                >
                  <span className="text-sm font-medium text-white/35 group-hover:text-[#cf8047] transition-colors tabular-nums">
                    07
                  </span>
                  <span className="text-white/80 group-hover:text-white transition-colors">
                    {t.navContact}
                  </span>
                </motion.button>
              </li>
            </ul>
          </nav>

          <div className="shell flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-t border-white/15 px-4 py-5 sm:px-8 text-xs font-medium tracking-wide text-white/60">
            <span>{clockText}</span>
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenContact();
              }}
              className="text-[#cf8047] font-semibold text-left hover:underline"
            >
              {t.ctaQuote} →
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
