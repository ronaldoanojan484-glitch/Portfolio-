import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Menu, Plus } from 'lucide-react';
import { motion } from 'motion/react';
import { I18N, LangCode, ServiceId } from './data/i18n';
import {
  AacStarIcon,
  ArrowRightIcon,
  ArrowUpRightIcon,
  GlobeIcon,
  StarFillIcon,
} from './components/Icons';
import { PageLoader } from './components/PageLoader';
import { LiquidHeroCanvas } from './components/LiquidHeroCanvas';
import { NavMenuOverlay } from './components/NavMenuOverlay';
import {
  AdminAuthModal,
  LegalModal,
  RequestQuotationModal,
  ServiceDetailModal,
} from './components/Modals';
import { AdminDashboardShell } from './components/admin/AdminDashboardShell';
import { useFiveTapGate } from './hooks/useFiveTapGate';
import { cmsApi, setMemoryBearerToken } from './services/cmsApi';
import type { PublicSitePayload } from './types/cms';
import heroBackdropImg from './assets/images/hero_aac_studio_1796086000141.jpg';

function CountUpNumber({ target }: { target: number }) {
  const [val, setVal] = useState(0);
  const ref = useRef<HTMLSpanElement | null>(null);
  const startedRef = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setVal(target);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && !startedRef.current) {
            startedRef.current = true;
            const start = performance.now();
            const duration = 900;
            const step = (now: number) => {
              const p = Math.min(1, (now - start) / duration);
              const eased = 1 - Math.pow(1 - p, 3);
              setVal(Math.round(eased * target));
              if (p < 1) requestAnimationFrame(step);
            };
            requestAnimationFrame(step);
            observer.disconnect();
          }
        }
      },
      { threshold: 0.25 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [target]);

  return (
    <span ref={ref} className="tabular-nums">
      {val}
    </span>
  );
}

export default function App() {
  const [lang, setLang] = useState<LangCode>(() => {
    try {
      const saved = localStorage.getItem('aac_lang') as LangCode | null;
      return saved && I18N[saved] ? saved : 'en';
    } catch {
      return 'en';
    }
  });

  const t = I18N[lang];

  const [cmsSite, setCmsSite] = useState<PublicSitePayload | null>(null);
  const [loaderDone, setLoaderDone] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [quoteOpen, setQuoteOpen] = useState(false);
  const [quoteInitService, setQuoteInitService] = useState<string | undefined>();
  const [quoteInitBudget, setQuoteInitBudget] = useState<string | undefined>();
  const [activeServiceId, setActiveServiceId] = useState<ServiceId | null>(null);
  const [legalKey, setLegalKey] = useState<'privacy' | 'terms' | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [adminAuthed, setAdminAuthed] = useState(false);
  const [adminPanelOpen, setAdminPanelOpen] = useState(false);

  const [slideIdx, setSlideIdx] = useState(0);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const [clock, setClock] = useState({ time: '9:41am', date: '1 Dec, 2026' });
  const [heroImgVisible, setHeroImgVisible] = useState(true);

  const handleSetLang = (next: LangCode) => {
    setLang(next);
    try {
      localStorage.setItem('aac_lang', next);
    } catch {
      // Ignore storage error
    }
  };

  // Load live CMS configuration & check session / /admin route
  useEffect(() => {
    cmsApi
      .getPublicSite()
      .then((payload) => setCmsSite(payload))
      .catch(() => {
        // Fallback to bundled defaults seamlessly
      });

    const isMobile = /Mobi|Android|iPhone/i.test(navigator.userAgent);
    const isTablet = /iPad|Tablet/i.test(navigator.userAgent);
    const device = isTablet ? 'tablet' : isMobile ? 'mobile' : 'desktop';
    cmsApi.trackVisit(window.location.pathname || '/', device, document.referrer ? 'Referral' : 'Direct');

    const wantsAdminRoute = window.location.pathname.startsWith('/admin');
    cmsApi
      .checkSession()
      .then((res) => {
        if (res.authenticated) {
          setAdminAuthed(true);
          if (wantsAdminRoute) setAdminPanelOpen(true);
        } else if (wantsAdminRoute) {
          setAuthModalOpen(true);
        }
      })
      .catch(() => {
        if (wantsAdminRoute) setAuthModalOpen(true);
      });
  }, []);

  // Sync theme variables & SEO JSON-LD
  useEffect(() => {
    const homePage = cmsSite?.pages.find((p) => p.slug === '/') || cmsSite?.pages[0];
    document.title = homePage?.seo?.metaTitle || t.metaTitle;
    document.documentElement.lang = lang;

    if (cmsSite?.theme) {
      const root = document.documentElement;
      const tk = cmsSite.theme.tokens;
      root.style.setProperty('--accent', tk.accent);
      root.style.setProperty('--accent-from', tk.accentFrom);
      root.style.setProperty('--accent-to', tk.accentTo);
      root.style.setProperty('--font-scale', String(tk.fontSizeScale || 1));
    }
  }, [cmsSite, t.metaTitle, lang]);

  // Live clock updater
  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      let hours = now.getHours();
      const mins = String(now.getMinutes()).padStart(2, '0');
      const ampm = hours >= 12 ? 'pm' : 'am';
      hours = hours % 12 || 12;
      const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      setClock({
        time: `${hours}:${mins}${ampm}`,
        date: `${now.getDate()} ${months[now.getMonth()]}, ${now.getFullYear()}`,
      });
    };
    updateClock();
    const timer = window.setInterval(updateClock, 15000);
    return () => window.clearInterval(timer);
  }, []);

  // Hero highlight carousel auto-advance
  useEffect(() => {
    const timer = window.setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % 3);
    }, 4500);
    return () => window.clearInterval(timer);
  }, []);

  const triggerAdminGate = useCallback(() => {
    if (adminAuthed) {
      setAdminPanelOpen(true);
    } else {
      setAuthModalOpen(true);
    }
  }, [adminAuthed]);

  // Keyboard shortcut Ctrl + Shift + A
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'a') {
        e.preventDefault();
        triggerAdminGate();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [triggerAdminGate]);

  const scrollToId = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  // Secret 5-tap gate (5 interactions within 3000ms, pointer-deduplicated)
  const { handlePointerDown } = useFiveTapGate(triggerAdminGate, () => scrollToId('home'));

  const openQuoteModal = (service?: string, budget?: string) => {
    setQuoteInitService(service);
    setQuoteInitBudget(budget);
    setQuoteOpen(true);
  };

  const handleLoaderComplete = useCallback(() => {
    setLoaderDone(true);
  }, []);

  // Derive live CMS sections & overrides cleanly with fallback to I18N
  const homePage = cmsSite?.pages.find((p) => p.slug === '/') || cmsSite?.pages[0];
  const sectionMap = useMemo(() => {
    const map = new Map<string, { visible: boolean; sortOrder: number; content: Record<string, string> }>();
    if (homePage) {
      for (const s of homePage.sections) {
        map.set(s.type, {
          visible: s.visible,
          sortOrder: s.sortOrder,
          content: (s.content[lang] || s.content.en || {}) as Record<string, string>,
        });
      }
    }
    return map;
  }, [homePage, lang]);

  const isVisibleSection = (type: string) => {
    if (!sectionMap.has(type)) return true;
    return Boolean(sectionMap.get(type)?.visible);
  };

  const secOrder = (type: string, fallback: number) => sectionMap.get(type)?.sortOrder ?? fallback;

  const heroContent = sectionMap.get('hero')?.content || {};
  const aboutContent = sectionMap.get('about')?.content || {};
  const weddingContent = sectionMap.get('wedding')?.content || {};
  const pricingContent = sectionMap.get('pricing')?.content || {};

  const glowActive = cmsSite?.theme?.tokens?.glowEffects ?? true;
  const darkMode = cmsSite?.theme?.mode === 'dark';
  const showLoader = cmsSite?.theme?.tokens?.loadingAnimation ?? true;
  const showThreeD = cmsSite?.theme?.tokens?.threeDEffects ?? true;

  const heroBg = cmsSite?.backgrounds.find((b) => b.scope === 'hero');
  const heroMediaAsset = heroBg?.mediaId
    ? cmsSite?.media.find((m) => m.id === heroBg.mediaId)
    : undefined;
  const heroImgSrc =
    heroMediaAsset?.type === 'image' && heroMediaAsset.url ? heroMediaAsset.url : heroBackdropImg;
  const heroVideoSrc =
    heroBg?.bgType === 'video' && heroBg.value ? heroBg.value : heroMediaAsset?.type === 'video' ? heroMediaAsset.url : '';

  const logoSettings = cmsSite?.logo;
  const logoImageUrl = darkMode
    ? logoSettings?.darkUrl || logoSettings?.lightUrl
    : logoSettings?.lightUrl;

  const currentSlide = t.slides[slideIdx % t.slides.length];

  const services: Array<{ id: ServiceId; idx: string; title: string; short: string }> = [
    { id: 'business', idx: '01', title: t.svc1Title, short: t.svc1Short },
    { id: 'weddingWeb', idx: '02', title: t.svc2Title, short: t.svc2Short },
    { id: 'weddingCard', idx: '03', title: t.svc3Title, short: t.svc3Short },
    { id: 'qrIdentity', idx: '04', title: t.svc4Title, short: t.svc4Short },
    { id: 'creative', idx: '05', title: t.svc5Title, short: t.svc5Short },
    { id: 'advanced', idx: '06', title: t.svc6Title, short: t.svc6Short },
  ];

  // Live CMS domain items with graceful default fallback
  const cmsPortfolio = cmsSite?.domainItems.filter((d) => d.itemType === 'portfolio') || [];
  const portfolioDemos =
    cmsPortfolio.length > 0
      ? cmsPortfolio.map((item) => ({
          href: item.url || '#',
          meta: item.subtitle[lang] || item.subtitle.en,
          title: item.title[lang] || item.title.en,
          desc: item.description[lang] || item.description.en,
          status: String(item.meta?.statusLabel || 'Demo'),
          tag: item.badge || 'Showcase',
        }))
      : [
          {
            href: 'https://aacwebdemo.netlify.app/',
            meta: t.demo1Meta,
            title: 'AAC Web Demo',
            desc: t.demo1Desc,
            status: t.statusConcept,
            tag: 'QR 1',
          },
          {
            href: 'https://aacroyalartcreation1.netlify.app/',
            meta: t.demo2Meta,
            title: 'AAC Main Website',
            desc: t.demo2Desc,
            status: t.statusExisting,
            tag: t.tagPortfolio,
          },
          {
            href: 'https://aacebook.ronaldoanojan484.workers.dev/?v=2026',
            meta: t.demo3Meta,
            title: 'PC Master Kit 2026',
            desc: t.demo3Desc,
            status: t.statusConcept,
            tag: 'QR 3',
          },
          {
            href: 'https://binoya-bungalow-site.vercel.app/',
            meta: t.demo4Meta,
            title: 'Hospitality & Bungalow Reference',
            desc: t.demo4Desc,
            status: t.statusReference,
            tag: t.tagHospitality,
          },
        ];

  const cmsPricing = cmsSite?.domainItems.filter((d) => d.itemType === 'pricing') || [];
  const pricingTiers =
    cmsPricing.length > 0
      ? cmsPricing.map((item) => ({
          name: item.title[lang] || item.title.en,
          price: item.priceLkr || 'LKR —',
          serviceCategory: String(item.meta?.serviceCategory || item.subtitle.en),
          budgetOption: String(item.meta?.budgetOption || item.description.en),
          featured: Boolean(item.meta?.featured),
        }))
      : t.pricing;

  const cmsFaqs = cmsSite?.domainItems.filter((d) => d.itemType === 'faq') || [];
  const faqsList =
    cmsFaqs.length > 0
      ? cmsFaqs.map((f) => ({
          q: f.title[lang] || f.title.en,
          a: f.description[lang] || f.description.en,
        }))
      : t.faqs;

  const archetypeExtraItems =
    cmsSite?.domainItems.filter((d) =>
      ['product', 'room', 'menu_item', 'course', 'tour', 'booking_slot', 'blog', 'gallery'].includes(
        d.itemType
      )
    ) || [];

  // Maintenance Screen (keeps 5-tap logo gate intact so admin can unlock)
  if (cmsSite?.site?.status === 'maintenance') {
    return (
      <div className="min-h-screen bg-[#0a0a0a] text-white flex flex-col items-center justify-center p-6 text-center">
        <button
          type="button"
          onPointerDown={handlePointerDown}
          className="inline-flex items-center gap-2.5 text-2xl font-semibold select-none mb-4"
        >
          <AacStarIcon className="w-7 h-7 text-[#cf8047] animate-float-slow" />
          <span>{logoSettings?.wordmark || 'AAC Royal Art Creation'}</span>
        </button>
        <p className="max-w-[38ch] text-sm text-white/70 leading-relaxed">
          {cmsSite.site.maintenanceMessage[lang] || cmsSite.site.maintenanceMessage.en}
        </p>

        <AdminAuthModal
          open={authModalOpen}
          onClose={() => setAuthModalOpen(false)}
          onSuccess={() => {
            setAdminAuthed(true);
            setAuthModalOpen(false);
            setAdminPanelOpen(true);
          }}
        />
        <AdminDashboardShell
          open={adminPanelOpen}
          onClose={() => setAdminPanelOpen(false)}
          onSignOut={async () => {
            await cmsApi.logout().catch(() => {});
            setMemoryBearerToken(null);
            setAdminAuthed(false);
            setAdminPanelOpen(false);
          }}
          onSiteSynced={(next) => setCmsSite(next)}
        />
      </div>
    );
  }

  return (
    <div
      className={`min-h-screen transition-colors ${glowActive ? 'glow-enabled' : ''} ${
        darkMode ? 'bg-[#0a0a0a] text-white' : 'bg-white text-[#111111]'
      }`}
    >
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[160] focus:rounded-[0.875rem] focus:bg-[#0a0a0a] focus:px-4 focus:py-2.5 focus:text-sm focus:text-white"
      >
        {t.skip}
      </a>

      {showLoader && (
        <PageLoader
          loadingLabel={t.loading}
          tagline={t.loaderTagline}
          onComplete={handleLoaderComplete}
        />
      )}

      {/* Top Navigation Bar */}
      <header className={`${cmsSite?.theme?.header?.sticky ? 'sticky bg-white/80 backdrop-blur-md' : 'absolute'} inset-x-0 top-0 z-50`}>
        <div className="shell flex items-center justify-between gap-4 sm:gap-8 px-4 py-4 sm:px-8 sm:py-5">
          <button
            type="button"
            onPointerDown={handlePointerDown}
            className={`inline-flex items-center gap-2 min-h-[2.75rem] select-none whitespace-nowrap shrink-0 text-base sm:text-lg font-semibold tracking-tight ${
              logoSettings?.backgroundStyle === 'pill'
                ? 'px-3.5 py-1.5 rounded-full bg-white/80 border border-[#e6e5e2] backdrop-blur-md'
                : logoSettings?.backgroundStyle === 'obsidian'
                  ? 'px-3.5 py-1.5 rounded-full bg-[#0a0a0a] text-white border border-[#cf8047]/40'
                  : darkMode
                    ? 'text-white'
                    : 'text-[#111111]'
            }`}
            aria-label="AAC Royal Art Creation Home"
          >
            {logoImageUrl ? (
              <img
                src={logoImageUrl}
                alt={logoSettings?.wordmark || 'AAC'}
                style={{ width: logoSettings?.widthPx || 24, height: logoSettings?.heightPx || 24 }}
                className="object-contain shrink-0"
              />
            ) : (
              (logoSettings?.showStarMark ?? true) && (
                <AacStarIcon className="w-5 h-5 text-[#b15f2c] shrink-0" />
              )
            )}
            <span>{logoSettings?.wordmark || 'AAC Royal Art Creation'}</span>
          </button>

          <nav
            className={`hidden lg:flex items-center gap-6 text-sm font-medium ${
              darkMode ? 'text-white/80' : 'text-[#111111]/80'
            }`}
            aria-label="Primary"
          >
            <button
              type="button"
              onClick={() => scrollToId('services')}
              className="hover:text-[#b15f2c] transition-colors whitespace-nowrap shrink-0 py-2"
            >
              {t.navServices}
            </button>
            <button
              type="button"
              onClick={() => scrollToId('works')}
              className="hover:text-[#b15f2c] transition-colors whitespace-nowrap shrink-0 py-2"
            >
              {t.navPortfolio}
            </button>
            <button
              type="button"
              onClick={() => scrollToId('wedding')}
              className="hover:text-[#b15f2c] transition-colors whitespace-nowrap shrink-0 py-2"
            >
              {t.navWedding}
            </button>
            <button
              type="button"
              onClick={() => scrollToId('pricing')}
              className="hover:text-[#b15f2c] transition-colors whitespace-nowrap shrink-0 py-2"
            >
              {t.navPricing}
            </button>
            <button
              type="button"
              onClick={() => openQuoteModal()}
              className="hover:text-[#b15f2c] transition-colors whitespace-nowrap shrink-0 py-2"
            >
              {t.navContact}
            </button>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            {(cmsSite?.theme?.header?.showLanguageSwitcher ?? true) && (
              <div
                className="inline-flex items-center p-0.5 rounded-[0.875rem] border border-[#e6e5e2] bg-white/75 backdrop-blur-md text-[#111111]"
                role="group"
                aria-label="Language selector"
              >
                {(['en', 'ta', 'si'] as LangCode[]).map((code) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => handleSetLang(code)}
                    className={`min-h-[2.125rem] px-2.5 py-1 rounded-[0.625rem] text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      lang === code
                        ? 'bg-[#0a0a0a] text-white shadow-sm'
                        : 'text-[#111111]/65 hover:text-[#111111]'
                    }`}
                  >
                    {code === 'en' ? 'EN' : code === 'ta' ? 'தமிழ்' : 'සිංහල'}
                  </button>
                ))}
              </div>
            )}

            {(cmsSite?.theme?.header?.showClock ?? true) && (
              <div
                className="hidden xl:flex items-center gap-2 border border-[#e6e5e2] bg-white/65 backdrop-blur-md rounded-[0.875rem] px-3 py-2 text-xs text-[#111111]/70 whitespace-nowrap shrink-0"
                aria-label="Local time"
              >
                <span className="font-semibold text-[#111111] tabular-nums">{clock.time}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{clock.date}</span>
              </div>
            )}

            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              className="min-h-[2.625rem] inline-flex items-center gap-2 border border-[#e6e5e2] bg-white/75 hover:bg-white text-[#111111] backdrop-blur-md rounded-[0.875rem] px-3.5 py-2 text-xs font-semibold uppercase tracking-wider transition-colors whitespace-nowrap shrink-0"
              aria-label="Open menu"
            >
              <Menu className="w-4 h-4" />
              <span className="hidden sm:inline">{t.menuBtn}</span>
            </button>
          </div>
        </div>
      </header>

      <main id="main" className="flex flex-col">
        {/* 1. Hero Section */}
        {isVisibleSection('hero') && (
          <section
            id="home"
            style={{ order: secOrder('hero', 1) }}
            className="relative isolate overflow-hidden rounded-b-[2rem] hero-bg-gradient text-[#111111]"
          >
            <div className="absolute inset-0 z-0">
              {heroVideoSrc ? (
                <video
                  src={heroVideoSrc}
                  autoPlay
                  muted
                  loop
                  playsInline
                  className="w-full h-full object-cover opacity-80"
                />
              ) : (
                heroImgVisible && (
                  <img
                    src={heroImgSrc}
                    alt="AAC Royal Art Creation studio architecture"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgVisible(false)}
                    className="w-full h-full object-cover opacity-80"
                  />
                )
              )}
              {showThreeD && <LiquidHeroCanvas />}
            </div>

            {glowActive && (
              <div
                className="pointer-events-none absolute -top-24 right-[-6rem] w-[26rem] h-[26rem] rounded-full bg-[#cf8047]/25 blur-[95px] animate-aura z-[1]"
                aria-hidden="true"
              />
            )}

            <div
              className="absolute inset-0 z-[1] pointer-events-none"
              style={{
                background:
                  'linear-gradient(to bottom, rgba(255,255,255,0.62), rgba(255,255,255,0.28), rgba(255,255,255,0.72))',
              }}
              aria-hidden="true"
            />

            <div className="shell relative z-20 flex flex-col lg:grid lg:grid-cols-12 lg:min-h-[90svh] lg:content-center gap-9 lg:gap-10 px-4 pt-28 pb-12 sm:px-8 sm:pt-32 sm:pb-16 lg:pt-36 lg:pb-20">
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={loaderDone ? { opacity: 1, y: 0 } : { opacity: 1, y: 0 }}
                transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                className="lg:col-span-7 flex flex-col gap-6"
              >
                <div className="text-xs font-semibold uppercase tracking-[0.08em] text-[#b15f2c]">
                  {heroContent.eyebrow || t.heroEyebrow}
                </div>

                <h1 className="max-w-[20ch] text-[clamp(2.2rem,5vw,3.85rem)] font-semibold leading-[1.06] tracking-[-0.02em] text-balance text-[#111111]">
                  <span className="block">{heroContent.headlineLine1 || t.heroH1[0]}</span>
                  <span className="block">{heroContent.headlineLine2 || t.heroH1[1]}</span>
                  <span className="block">{heroContent.headlineLine3 || t.heroH1[2]}</span>
                </h1>

                <p className="max-w-[54ch] text-base sm:text-[1.0625rem] leading-relaxed text-[#111111]/80">
                  {heroContent.subtitle || t.heroSubtitle}
                </p>

                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="inline-flex items-center gap-0.5 text-[#b15f2c]" aria-label="Five star quality standard">
                    {[0, 1, 2, 3, 4].map((idx) => (
                      <StarFillIcon key={idx} className="w-4 h-4" />
                    ))}
                  </span>
                  <span className="text-sm font-medium text-[#111111]/80">
                    {heroContent.badge || t.heroBadge}
                  </span>
                </div>

                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => openQuoteModal()}
                    className="group inline-flex items-center gap-3 min-h-[2.875rem] rounded-full bg-[#0a0a0a] text-white pl-5 pr-1.5 py-1.5 text-[0.9375rem] font-medium hover:bg-[#1e1e1e] transition-all whitespace-nowrap shrink-0 glow-gold"
                  >
                    <span>{heroContent.ctaPrimary || t.ctaQuote}</span>
                    <span className="w-9 h-9 grid place-items-center rounded-full bg-white text-[#0a0a0a] group-hover:translate-x-0.5 transition-transform">
                      <ArrowRightIcon className="w-4 h-4" />
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => scrollToId('services')}
                    className="inline-flex items-center justify-center min-h-[2.875rem] rounded-full border border-[#111111]/20 bg-white/75 hover:bg-white text-[#111111] px-6 py-3 text-[0.9375rem] font-medium transition-colors whitespace-nowrap shrink-0"
                  >
                    {heroContent.ctaSecondary || t.ctaExplore}
                  </button>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
                className="lg:col-span-5 flex flex-col items-stretch lg:items-end justify-center gap-6"
              >
                {/* Studio Highlights Card */}
                <div className="w-full max-w-[24rem] lg:w-[22rem] rounded-[1.25rem] bg-white/85 backdrop-blur-md p-2 border border-[#e6e5e2] shadow-lg glow-card animate-float-slow">
                  <div className="flex gap-2.5">
                    <div className="w-[5.5rem] aspect-square shrink-0 grid place-items-center rounded-[0.875rem] bg-[#0a0a0a] text-[#cf8047] glow-gold">
                      <AacStarIcon className="w-7 h-7" />
                    </div>
                    <div className="flex-1 min-w-0 rounded-[0.875rem] bg-[#f1f0ee]/90 p-3 flex flex-col justify-between">
                      <div
                        onClick={() => setSlideIdx((prev) => (prev + 1) % 3)}
                        className="cursor-pointer min-h-[3.5rem] flex flex-col gap-0.5"
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            setSlideIdx((prev) => (prev + 1) % 3);
                          }
                        }}
                      >
                        <span className="text-[0.6875rem] font-semibold uppercase tracking-wider text-[#b15f2c]">
                          {currentSlide.cap}
                        </span>
                        <span className="text-sm font-semibold leading-snug text-[#111111]">
                          {currentSlide.title}
                        </span>
                      </div>

                      <div className="flex items-center justify-between mt-2">
                        <div className="flex items-center gap-1" aria-hidden="true">
                          {[0, 1, 2].map((d) => (
                            <span
                              key={d}
                              className={`h-1 rounded-full transition-all ${
                                slideIdx === d ? 'w-4 bg-[#b15f2c]' : 'w-1.5 bg-[#111111]/20'
                              }`}
                            />
                          ))}
                        </div>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setSlideIdx((prev) => (prev + 2) % 3)}
                            className="w-8 h-8 grid place-items-center rounded-full bg-white text-[#111111]/80 border border-[#e6e5e2] hover:bg-[#f7f4ec]"
                            aria-label="Previous highlight"
                          >
                            <ArrowRightIcon className="w-3.5 h-3.5 rotate-180" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setSlideIdx((prev) => (prev + 1) % 3)}
                            className="w-8 h-8 grid place-items-center rounded-full bg-white text-[#111111]/80 border border-[#e6e5e2] hover:bg-[#f7f4ec]"
                            aria-label="Next highlight"
                          >
                            <ArrowRightIcon className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Six Divisions Summary */}
                <div className="w-full max-w-[24rem] lg:w-[22rem]">
                  <div className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-[#111111]/60 lg:text-right">
                    {t.divisionsLabel}
                  </div>
                  <ul className="grid grid-cols-2 gap-x-3 gap-y-2 text-[0.8125rem] text-[#111111]/85">
                    {(
                      [
                        ['business', '01', t.divShort1],
                        ['weddingWeb', '02', t.divShort2],
                        ['weddingCard', '03', t.divShort3],
                        ['qrIdentity', '04', t.divShort4],
                        ['creative', '05', t.divShort5],
                        ['advanced', '06', t.divShort6],
                      ] as const
                    ).map(([id, idx, label]) => (
                      <li key={id}>
                        <button
                          type="button"
                          onClick={() => setActiveServiceId(id)}
                          className="inline-flex items-center gap-1.5 hover:text-[#b15f2c] transition-colors text-left"
                        >
                          <span className="text-[#b15f2c] font-semibold">{idx}</span>
                          <span>{label}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              </motion.div>
            </div>

            <div className="shell relative z-20 flex flex-wrap items-center justify-between gap-2 sm:gap-4 border-t border-[#111111]/12 px-4 py-4 sm:px-8 sm:py-5 text-xs font-medium tracking-wide text-[#111111]/70">
              <span>{t.statusLeft}</span>
              <span className="hidden sm:inline">{t.statusCenter}</span>
              <button
                type="button"
                onClick={() => scrollToId('services')}
                className="inline-flex items-center gap-1.5 hover:text-[#111111]"
              >
                <span>{t.statusScroll}</span>
                <span aria-hidden="true">↓</span>
              </button>
            </div>
          </section>
        )}

        {/* 2. About / Studio Promise */}
        {isVisibleSection('about') && (
          <section id="about" style={{ order: secOrder('about', 2) }}>
            <div className="shell grid grid-cols-1 lg:grid-cols-2 items-center gap-10 lg:gap-14 px-4 py-16 sm:px-8 sm:py-20 lg:py-24">
              <div className="relative min-h-[12rem] lg:min-h-[19rem] flex flex-col justify-between gap-8">
                <GlobeIcon className="w-40 h-40 sm:w-56 sm:h-56 text-current opacity-[0.06] pointer-events-none" />
                <div className="text-xs font-semibold uppercase tracking-[0.08em] text-[#b15f2c]">
                  {aboutContent.eyebrow || t.aboutEyebrow}
                </div>
                <div className="flex items-center gap-3 text-[0.9375rem] opacity-80">
                  <GlobeIcon className="w-6 h-6 text-[#b15f2c] shrink-0" />
                  <span className="max-w-[26ch] leading-snug">{aboutContent.note || t.aboutNote}</span>
                </div>
              </div>

              <div className="flex flex-col gap-8">
                <h2 className="text-[clamp(1.375rem,2.5vw,1.95rem)] font-medium leading-snug tracking-tight text-balance">
                  <span>{aboutContent.headlineMain || t.aboutHeadlineMain}</span>
                  <span className="opacity-60">{aboutContent.headlineSub || t.aboutHeadlineSub}</span>
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="p-4 rounded-[0.875rem] bg-[#f1f0ee] text-[#111111] border border-[#e6e5e2] glow-card">
                    <div className="text-sm font-semibold mb-1">{aboutContent.p1Title || t.prin1Title}</div>
                    <p className="text-[0.8125rem] text-[#6e6c67] leading-snug">{aboutContent.p1Copy || t.prin1Copy}</p>
                  </div>
                  <div className="p-4 rounded-[0.875rem] bg-[#f1f0ee] text-[#111111] border border-[#e6e5e2] glow-card">
                    <div className="text-sm font-semibold mb-1">{aboutContent.p2Title || t.prin2Title}</div>
                    <p className="text-[0.8125rem] text-[#6e6c67] leading-snug">{aboutContent.p2Copy || t.prin2Copy}</p>
                  </div>
                  <div className="p-4 rounded-[0.875rem] bg-[#f1f0ee] text-[#111111] border border-[#e6e5e2] glow-card">
                    <div className="text-sm font-semibold mb-1">{aboutContent.p3Title || t.prin3Title}</div>
                    <p className="text-[0.8125rem] text-[#6e6c67] leading-snug">{aboutContent.p3Copy || t.prin3Copy}</p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-5 border-t border-[#e6e5e2]/50 pt-6">
                  <div className="flex flex-col gap-2">
                    <span className="text-xs opacity-65">{t.aboutQuickLinks}</span>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => openQuoteModal()}
                        className="min-h-[2.5rem] px-3.5 rounded-full text-[0.8125rem] font-medium accent-glow-btn whitespace-nowrap"
                      >
                        {t.btnGetQuote}
                      </button>
                      <button
                        type="button"
                        onClick={() => scrollToId('qr-register')}
                        className="min-h-[2.5rem] px-3.5 rounded-full text-[0.8125rem] font-medium bg-[#f1f0ee] hover:bg-[#e3e2df] text-[#111111]/85 transition-colors whitespace-nowrap"
                      >
                        {t.btnQr}
                      </button>
                      <button
                        type="button"
                        onClick={() => scrollToId('faq')}
                        className="min-h-[2.5rem] px-3.5 rounded-full text-[0.8125rem] font-medium bg-[#f1f0ee] hover:bg-[#e3e2df] text-[#111111]/85 transition-colors whitespace-nowrap"
                      >
                        FAQ
                      </button>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => scrollToId('pricing')}
                    className="inline-flex items-center gap-3 min-h-[2.875rem] rounded-full border border-[#e6e5e2] bg-white text-[#111111] hover:bg-[#f1f0ee] pl-5 pr-1.5 py-1.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>{t.btnPricing}</span>
                    <span className="w-9 h-9 grid place-items-center rounded-full bg-[#0a0a0a] text-white">
                      <ArrowRightIcon className="w-4 h-4" />
                    </span>
                  </button>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* 3. Brand Pillars Band */}
        {isVisibleSection('pillars') && (
          <section style={{ order: secOrder('pillars', 3) }} aria-label="Brand Pillars">
            <ul className="shell grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 px-4 py-6 sm:px-8 sm:py-8">
              <li>
                <div className="grid place-items-center text-center px-3 h-20 sm:h-36 rounded-full bg-[#f1f0ee] text-[#111111] text-lg sm:text-3xl font-semibold glow-card">
                  {t.band1}
                </div>
              </li>
              <li>
                <div className="grid place-items-center text-center px-3 h-20 sm:h-36 rounded-full accent-tile-glow glow-gold text-lg sm:text-3xl font-semibold">
                  {t.band2}
                </div>
              </li>
              <li>
                <div
                  className="grid place-items-center text-center px-3 h-20 sm:h-36 rounded-full bg-[#0a0a0a] text-white border border-white/10"
                  aria-label="Forward"
                >
                  <ArrowRightIcon className="w-6 h-6 sm:w-9 sm:h-9" />
                </div>
              </li>
              <li>
                <div className="grid place-items-center text-center px-3 h-20 sm:h-36 rounded-full bg-[#f1f0ee]/85 text-[#111111]/60 text-lg sm:text-3xl font-semibold glow-card">
                  {t.band4}
                </div>
              </li>
            </ul>
          </section>
        )}

        {/* 4. Services Section */}
        {isVisibleSection('services') && (
          <section id="services" style={{ order: secOrder('services', 4) }}>
            <div className="shell px-4 py-16 sm:px-8 sm:py-20 lg:py-24">
              <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-10 sm:mb-12">
                <div>
                  <div className="text-xs font-semibold uppercase tracking-[0.08em] text-[#b15f2c]">
                    {t.servicesEyebrow}
                  </div>
                  <h2 className="mt-3 max-w-[18ch] text-[clamp(1.875rem,4vw,3rem)] font-semibold tracking-tight leading-[1.1] text-balance">
                    {t.servicesHeading}
                  </h2>
                </div>
                <p className="max-w-[36ch] text-[0.9375rem] opacity-65">{t.servicesSub}</p>
              </div>

              <ul>
                {services.map((svc) => (
                  <li
                    key={svc.id}
                    className="border-t border-[#e6e5e2]/50 last:border-b"
                  >
                    <button
                      type="button"
                      onClick={() => setActiveServiceId(svc.id)}
                      className="group w-full text-left flex items-center gap-3.5 sm:gap-6 rounded-[1.25rem] px-3 py-5 sm:px-6 sm:py-7 hover:bg-[#f1f0ee]/60 hover:text-[#111111] transition-all"
                    >
                      <span className="w-7 text-sm font-semibold text-[#b15f2c] shrink-0 tabular-nums">
                        {svc.idx}
                      </span>
                      <div className="flex-1 min-w-0">
                        <h3 className="text-[clamp(1.1875rem,2.5vw,2rem)] font-medium tracking-tight leading-tight">
                          {svc.title}
                        </h3>
                        <p className="mt-1 text-sm opacity-65 lg:hidden">{svc.short}</p>
                      </div>
                      <p className="hidden lg:block max-w-[24rem] text-[0.9rem] leading-relaxed opacity-65">
                        {svc.short}
                      </p>
                      <span className="w-10 h-10 sm:w-12 sm:h-12 grid place-items-center rounded-full bg-[#0a0a0a] text-white shrink-0 group-hover:scale-105 group-hover:bg-[#b15f2c] transition-all glow-gold">
                        <ArrowUpRightIcon className="w-4 h-4 sm:w-5 sm:h-5" />
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}

        {/* Dynamic Archetype Showcase (Products, Rooms, Menu, Courses, Tours, Blog, Gallery) */}
        {archetypeExtraItems.length > 0 && (
          <section id="archetype-modules" style={{ order: 4 }}>
            <div className="shell px-4 pb-16 sm:px-8">
              <div className="mb-6">
                <span className="text-xs font-semibold uppercase tracking-[0.08em] text-[#b15f2c]">
                  {cmsSite?.site.activeArchetype.replace('_', ' ')} Collection
                </span>
                <h2 className="mt-2 text-2xl sm:text-3xl font-semibold tracking-tight">
                  Featured Offerings
                </h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {archetypeExtraItems.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-[1.5rem] border border-[#e6e5e2] bg-[#f1f0ee] text-[#111111] p-5 flex flex-col justify-between gap-3 glow-card"
                  >
                    <div>
                      <div className="text-[0.7rem] font-semibold uppercase tracking-wider text-[#b15f2c]">
                        {item.itemType.replace('_', ' ')}
                      </div>
                      <h3 className="text-lg font-semibold mt-1">{item.title[lang] || item.title.en}</h3>
                      <p className="text-xs text-[#6e6c67] mt-1.5 leading-relaxed">
                        {item.description[lang] || item.description.en}
                      </p>
                    </div>
                    <div className="flex items-center justify-between pt-2 border-t border-[#e6e5e2]">
                      <span className="text-sm font-bold text-[#b15f2c] tabular-nums">
                        {item.priceLkr || 'Custom'}
                      </span>
                      <button
                        type="button"
                        onClick={() => openQuoteModal(item.title.en)}
                        className="px-3.5 py-1.5 rounded-full bg-[#0a0a0a] text-white text-xs font-medium"
                      >
                        Enquire
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* 5. Portfolio & Verified Demo Register */}
        {isVisibleSection('portfolio') && (
          <section id="works" style={{ order: secOrder('portfolio', 5) }}>
            <div className="shell px-4 pt-8 pb-16 sm:px-8 sm:pt-10 sm:pb-22">
              <div className="flex flex-col items-center gap-3.5 mb-10 text-center">
                <span className="text-xs font-semibold uppercase tracking-[0.08em] text-[#b15f2c]">
                  {t.portfolioEyebrow}
                </span>
                <h2 className="text-[clamp(1.875rem,4vw,3rem)] font-semibold tracking-tight leading-tight text-balance">
                  {t.portfolioHeading}
                </h2>
                <p className="max-w-[58ch] text-sm opacity-65 leading-relaxed">
                  {t.portfolioRule}
                </p>
              </div>

              <ul className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
                {portfolioDemos.map((demo) => (
                  <li key={demo.href + demo.title}>
                    <a
                      href={demo.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block group"
                    >
                      <article className="relative flex flex-col justify-between min-h-[20rem] sm:min-h-[23rem] overflow-hidden rounded-[2rem] portfolio-card-bg p-6 sm:p-8 text-white border border-white/10 transition-all duration-300 group-hover:-translate-y-1 glow-card">
                        <div className="relative z-10 flex items-center justify-between gap-3 text-xs tracking-wide text-white/65">
                          <span>{demo.meta}</span>
                          <span className="w-11 h-11 grid place-items-center rounded-full bg-white/10 text-white border border-white/15 group-hover:bg-[#cf8047] group-hover:border-[#cf8047] transition-colors shrink-0">
                            <ArrowUpRightIcon className="w-4 h-4" />
                          </span>
                        </div>

                        <div className="relative z-10 mt-10">
                          <div className="text-xs font-medium text-[#f6c9a5] mb-1.5">
                            {demo.status} · {demo.tag}
                          </div>
                          <h3 className="text-[clamp(1.375rem,2.4vw,1.875rem)] font-medium tracking-tight">
                            {demo.title}
                          </h3>
                          <p className="mt-2 max-w-[36ch] text-sm leading-relaxed text-white/75">
                            {demo.desc}
                          </p>
                          <span className="inline-block mt-2.5 text-xs text-[#cf8047] break-all group-hover:underline">
                            {demo.href}
                          </span>
                        </div>
                      </article>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}

        {/* 6. Wedding Studio Spotlight */}
        {isVisibleSection('wedding') && (
          <section id="wedding" style={{ order: secOrder('wedding', 6) }}>
            <div className="shell px-4 pt-4 pb-16 sm:px-8 sm:pb-22">
              <div className="rounded-[2rem] wedding-studio-bg text-[#111111] border border-[#e4dac4] px-5 py-8 sm:p-12 lg:p-14 grid grid-cols-1 lg:grid-cols-[1.2fr_1fr] gap-8 items-center glow-card">
                <div>
                  <span className="text-xs font-semibold uppercase tracking-[0.08em] text-[#b15f2c]">
                    {weddingContent.eyebrow || t.weddingEyebrow}
                  </span>
                  <h2 className="mt-3 text-[clamp(1.625rem,3vw,2.375rem)] font-semibold leading-tight tracking-tight text-balance">
                    {weddingContent.heading || t.weddingHeading}
                  </h2>
                  <p className="mt-3.5 text-[#111111]/75 text-[0.95rem] leading-relaxed max-w-[52ch]">
                    {weddingContent.copy || t.weddingCopy}
                  </p>
                  <p className="mt-3.5 text-xs sm:text-[0.8125rem] text-[#b15f2c] font-medium">
                    {weddingContent.privacy || t.weddingPrivacy}
                  </p>
                  <div className="mt-6">
                    <button
                      type="button"
                      onClick={() =>
                        openQuoteModal('Wedding Website + Card', 'LKR 10,000 – 25,000')
                      }
                      className="group inline-flex items-center gap-3 min-h-[2.875rem] rounded-full accent-glow-btn pl-5 pr-1.5 py-1.5 text-[0.9375rem] font-medium whitespace-nowrap"
                    >
                      <span>{weddingContent.cta || t.weddingCta}</span>
                      <span className="w-9 h-9 grid place-items-center rounded-full bg-white text-[#0a0a0a] group-hover:translate-x-0.5 transition-transform">
                        <ArrowRightIcon className="w-4 h-4" />
                      </span>
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="bg-white/85 border border-[#b15f2c]/15 rounded-[1.25rem] p-4 glow-card">
                    <h3 className="text-[0.9375rem] font-semibold mb-1">{t.wedF1Title}</h3>
                    <p className="text-[0.8125rem] text-[#6e6c67] leading-snug">{t.wedF1Copy}</p>
                  </div>
                  <div className="bg-white/85 border border-[#b15f2c]/15 rounded-[1.25rem] p-4 glow-card">
                    <h3 className="text-[0.9375rem] font-semibold mb-1">{t.wedF2Title}</h3>
                    <p className="text-[0.8125rem] text-[#6e6c67] leading-snug">{t.wedF2Copy}</p>
                  </div>
                  <div className="bg-white/85 border border-[#b15f2c]/15 rounded-[1.25rem] p-4 glow-card">
                    <h3 className="text-[0.9375rem] font-semibold mb-1">{t.wedF3Title}</h3>
                    <p className="text-[0.8125rem] text-[#6e6c67] leading-snug">{t.wedF3Copy}</p>
                  </div>
                  <div className="bg-white/85 border border-[#b15f2c]/15 rounded-[1.25rem] p-4 glow-card">
                    <h3 className="text-[0.9375rem] font-semibold mb-1">{t.wedF4Title}</h3>
                    <p className="text-[0.8125rem] text-[#6e6c67] leading-snug">{t.wedF4Copy}</p>
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* 7. Pricing Framework (LKR) */}
        {isVisibleSection('pricing') && (
          <section id="pricing" style={{ order: secOrder('pricing', 7) }}>
            <div className="shell px-4 pt-6 pb-16 sm:px-8 sm:pb-22">
              <div className="flex flex-col gap-2.5 mb-8">
                <span className="text-xs font-semibold uppercase tracking-[0.08em] text-[#b15f2c]">
                  {pricingContent.eyebrow || t.pricingEyebrow}
                </span>
                <h2 className="text-[clamp(1.875rem,3.8vw,2.75rem)] font-semibold tracking-tight leading-tight text-balance">
                  {pricingContent.heading || t.pricingHeading}
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
                {pricingTiers.map((tier) => (
                  <div
                    key={tier.name}
                    className={`flex flex-col justify-between gap-4 rounded-[1.25rem] border p-5 transition-transform duration-200 hover:-translate-y-1 glow-card ${
                      tier.featured
                        ? 'bg-[#0a0a0a] text-white border-[#cf8047]/45 glow-gold'
                        : 'bg-[#f1f0ee] text-[#111111] border-[#e6e5e2]'
                    }`}
                  >
                    <div className="flex flex-col gap-2">
                      <div className="text-[0.9375rem] font-semibold leading-snug">{tier.name}</div>
                      <div
                        className={`text-xl font-bold tabular-nums ${
                          tier.featured ? 'text-[#cf8047]' : 'text-[#b15f2c]'
                        }`}
                      >
                        {tier.price}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => openQuoteModal(tier.serviceCategory, tier.budgetOption)}
                      className={`w-full min-h-[2.5rem] rounded-full text-xs font-semibold transition-colors whitespace-nowrap ${
                        tier.featured
                          ? 'accent-glow-btn text-white'
                          : 'border border-[#e6e5e2] bg-white hover:bg-[#e3e2df] text-[#111111]'
                      }`}
                    >
                      {t.priceBtn}
                    </button>
                  </div>
                ))}
              </div>

              <p className="mt-6 p-4 rounded-[0.875rem] bg-[#f9f6ef] text-[#111111]/80 border border-[#e9dec7] text-xs sm:text-[0.85rem] leading-relaxed">
                {pricingContent.disclaimer || t.pricingDisclaimer}
              </p>
            </div>
          </section>
        )}

        {/* 8. QR Register */}
        {isVisibleSection('qr') && (
          <section id="qr-register" style={{ order: secOrder('qr', 8) }}>
            <div className="shell px-4 pt-4 pb-16 sm:px-8 sm:pb-22">
              <span className="text-xs font-semibold uppercase tracking-[0.08em] text-[#b15f2c]">
                {t.qrEyebrow}
              </span>
              <h2 className="mt-2.5 text-[clamp(1.875rem,3.8vw,2.75rem)] font-semibold tracking-tight leading-tight">
                {t.qrHeading}
              </h2>

              <div className="mt-7 grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="rounded-[1.25rem] border border-[#e6e5e2] bg-[#f1f0ee] text-[#111111] p-5 flex gap-4 items-center glow-card">
                  <div className="w-[4.5rem] h-[4.5rem] rounded-xl bg-white border border-[#e6e5e2] grid place-items-center shrink-0 font-bold text-xs text-[#0a0a0a]">
                    WD
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-[0.9375rem] font-semibold">{t.qr1Title}</div>
                    <a
                      href="https://aacwebdemo.netlify.app/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block mt-1 text-xs text-[#b15f2c] break-all hover:underline"
                    >
                      https://aacwebdemo.netlify.app/
                    </a>
                    <p className="mt-1.5 text-xs text-[#6e6c67] leading-snug">{t.qr1Status}</p>
                  </div>
                </div>

                <div className="rounded-[1.25rem] border border-[#e6e5e2] bg-[#f1f0ee] text-[#111111] p-5 flex gap-4 items-center glow-card">
                  <div className="w-[4.5rem] h-[4.5rem] rounded-xl bg-white border border-[#e6e5e2] grid place-items-center shrink-0 font-bold text-xs text-[#0a0a0a]">
                    AAC
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-[0.9375rem] font-semibold">{t.qr2Title}</div>
                    <span className="block mt-1 text-xs text-[#b15f2c]">{t.qr2Url}</span>
                    <p className="mt-1.5 text-xs text-[#6e6c67] leading-snug">{t.qr2Status}</p>
                  </div>
                </div>

                <div className="rounded-[1.25rem] border border-[#e6e5e2] bg-[#f1f0ee] text-[#111111] p-5 flex gap-4 items-center glow-card">
                  <div className="w-[4.5rem] h-[4.5rem] rounded-xl bg-[#0a0a0a] border border-[#cf8047]/50 grid place-items-center shrink-0 font-bold text-xs text-[#cf8047] glow-gold">
                    AAC ♛
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-[0.9375rem] font-semibold">{t.qr3Title}</div>
                    <a
                      href="https://aacebook.ronaldoanojan484.workers.dev/?v=2026"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block mt-1 text-xs text-[#b15f2c] break-all hover:underline"
                    >
                      https://aacebook.ronaldoanojan484.workers.dev/?v=2026
                    </a>
                    <p className="mt-1.5 text-xs text-[#6e6c67] leading-snug">{t.qr3Status}</p>
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* 9. Stats & Standards */}
        {isVisibleSection('stats') && (
          <section id="process" style={{ order: secOrder('stats', 9) }}>
            <div className="shell px-4 pb-16 sm:px-8 sm:pb-22">
              <div className="rounded-[2rem] stats-panel-bg px-5 py-10 sm:p-14 lg:p-16 text-white border border-white/10 glow-card">
                <div className="text-xs font-semibold uppercase tracking-[0.08em] text-[#cf8047]">
                  {t.statsEyebrow}
                </div>
                <h2 className="mt-3 max-w-[24ch] text-[clamp(1.625rem,3.2vw,2.375rem)] font-medium tracking-tight leading-snug text-balance">
                  {t.statsHeading}
                </h2>

                <ul className="mt-11 grid grid-cols-2 lg:grid-cols-4 gap-8">
                  <li>
                    <div className="text-[clamp(2.25rem,5vw,4rem)] font-semibold tracking-tight leading-none">
                      <CountUpNumber target={6} />
                    </div>
                    <p className="mt-2.5 text-sm text-white/65">{t.stat1Label}</p>
                  </li>
                  <li>
                    <div className="text-[clamp(2.25rem,5vw,4rem)] font-semibold tracking-tight leading-none">
                      <CountUpNumber target={3} />
                    </div>
                    <p className="mt-2.5 text-sm text-white/65">{t.stat2Label}</p>
                  </li>
                  <li>
                    <div className="text-[clamp(2.25rem,5vw,4rem)] font-semibold tracking-tight leading-none">
                      <CountUpNumber target={10} />+
                    </div>
                    <p className="mt-2.5 text-sm text-white/65">{t.stat3Label}</p>
                  </li>
                  <li>
                    <div className="text-[clamp(2.25rem,5vw,4rem)] font-semibold tracking-tight leading-none">
                      <CountUpNumber target={100} />%
                    </div>
                    <p className="mt-2.5 text-sm text-white/65">{t.stat4Label}</p>
                  </li>
                </ul>
              </div>
            </div>
          </section>
        )}

        {/* 10. FAQ Accordion */}
        {isVisibleSection('faq') && (
          <section id="faq" style={{ order: secOrder('faq', 10) }}>
            <div className="shell px-4 pt-4 pb-20 sm:px-8 sm:pb-24">
              <span className="text-xs font-semibold uppercase tracking-[0.08em] text-[#b15f2c]">
                FAQ
              </span>
              <h2 className="mt-2.5 text-[clamp(1.875rem,3.8vw,2.75rem)] font-semibold tracking-tight leading-tight">
                {t.faqHeading}
              </h2>

              <div className="mt-8 flex flex-col gap-3">
                {faqsList.map((faq, i) => {
                  const isOpen = openFaqIdx === i;
                  return (
                    <div
                      key={i}
                      className="border border-[#e6e5e2] rounded-[1.25rem] bg-[#f1f0ee] text-[#111111] overflow-hidden glow-card"
                    >
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        onClick={() => setOpenFaqIdx(isOpen ? null : i)}
                        className="w-full min-h-[3.5rem] px-5 py-4 flex items-center justify-between gap-4 text-left text-[0.95rem] font-semibold"
                      >
                        <span>{faq.q}</span>
                        <span
                          className={`w-7 h-7 rounded-full border grid place-items-center shrink-0 transition-transform duration-200 ${
                            isOpen
                              ? 'rotate-45 bg-[#0a0a0a] text-white border-[#0a0a0a]'
                              : 'bg-white text-[#111111] border-[#e6e5e2]'
                          }`}
                        >
                          <Plus className="w-4 h-4" />
                        </span>
                      </button>
                      {isOpen && (
                        <div className="px-5 pb-4 text-sm leading-relaxed text-[#6e6c67]">
                          {faq.a}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        )}
      </main>

      {/* 11. Footer */}
      <footer className="relative overflow-hidden rounded-t-[2rem] bg-[#0a0a0a] text-white">
        {glowActive && (
          <div
            className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[32rem] h-48 rounded-full bg-[#cf8047]/15 blur-[90px]"
            aria-hidden="true"
          />
        )}
        <div className="shell relative z-10 px-4 pt-16 pb-9 sm:px-8 sm:pt-20 sm:pb-10">
          <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-7 border-b border-white/15 pb-12">
            <h2 className="max-w-[18ch] text-[clamp(1.875rem,4vw,3.5rem)] font-semibold tracking-tight leading-[1.08] text-balance">
              {t.footerHeading}
            </h2>

            <button
              type="button"
              onClick={() => openQuoteModal()}
              className="group inline-flex items-center gap-3 min-h-[2.875rem] rounded-full bg-[#f1f0ee] text-[#111111] pl-5 pr-1.5 py-1.5 text-[0.9375rem] font-medium hover:bg-white transition-colors whitespace-nowrap shrink-0 self-start lg:self-auto"
            >
              <span>{t.footerCta}</span>
              <span className="w-9 h-9 grid place-items-center rounded-full bg-[#0a0a0a] text-white group-hover:translate-x-0.5 transition-transform">
                <ArrowUpRightIcon className="w-4 h-4" />
              </span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr] gap-10 py-12">
            <div>
              <div className="inline-flex items-center gap-2 text-lg font-semibold">
                <AacStarIcon className="w-5 h-5 text-[#cf8047]" />
                <span>{logoSettings?.wordmark || 'AAC Royal Art Creation'}</span>
              </div>
              <p className="mt-3.5 max-w-[28ch] text-sm leading-relaxed text-white/65">
                {cmsSite?.theme?.footer?.tagline?.[lang] || t.footerTagline}
              </p>
            </div>

            <div>
              <h3 className="text-xs uppercase tracking-wider text-white/45 mb-4">
                {t.footerColNav}
              </h3>
              <ul className="flex flex-col gap-1 text-sm">
                <li>
                  <button
                    type="button"
                    onClick={() => scrollToId('home')}
                    className="py-1.5 text-white/75 hover:text-white transition-colors"
                  >
                    {t.navHome}
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => scrollToId('services')}
                    className="py-1.5 text-white/75 hover:text-white transition-colors"
                  >
                    {t.navServices}
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => scrollToId('works')}
                    className="py-1.5 text-white/75 hover:text-white transition-colors"
                  >
                    {t.navPortfolio}
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => scrollToId('pricing')}
                    className="py-1.5 text-white/75 hover:text-white transition-colors"
                  >
                    {t.navPricing}
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs uppercase tracking-wider text-white/45 mb-4">
                {t.footerColDivisions}
              </h3>
              <ul className="flex flex-col gap-1 text-sm">
                <li>
                  <button
                    type="button"
                    onClick={() => setActiveServiceId('business')}
                    className="py-1.5 text-white/75 hover:text-white transition-colors"
                  >
                    {t.divShort1}
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setActiveServiceId('weddingWeb')}
                    className="py-1.5 text-white/75 hover:text-white transition-colors"
                  >
                    {t.divShort2}
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setActiveServiceId('qrIdentity')}
                    className="py-1.5 text-white/75 hover:text-white transition-colors"
                  >
                    {t.divShort4}
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setActiveServiceId('advanced')}
                    className="py-1.5 text-white/75 hover:text-white transition-colors"
                  >
                    {t.divShort6}
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs uppercase tracking-wider text-white/45 mb-4">
                {t.footerColSupport}
              </h3>
              <ul className="flex flex-col gap-1 text-sm">
                <li>
                  <button
                    type="button"
                    onClick={() => scrollToId('qr-register')}
                    className="py-1.5 text-white/75 hover:text-white transition-colors"
                  >
                    {t.btnQr}
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => scrollToId('faq')}
                    className="py-1.5 text-white/75 hover:text-white transition-colors"
                  >
                    FAQ
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => openQuoteModal()}
                    className="py-1.5 text-white/75 hover:text-white transition-colors"
                  >
                    {t.navContact}
                  </button>
                </li>
              </ul>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-3.5 border-t border-white/15 pt-7 text-xs text-white/55 text-center sm:text-left">
            <span>
              {cmsSite?.theme?.footer?.copyright || '© 2026 AAC Royal Art Creation. All rights reserved.'}
            </span>
            <div className="flex gap-5">
              <button
                type="button"
                onClick={() => setLegalKey('privacy')}
                className="hover:text-white transition-colors"
              >
                {t.legalPrivacy}
              </button>
              <button
                type="button"
                onClick={() => setLegalKey('terms')}
                className="hover:text-white transition-colors"
              >
                {t.legalTerms}
              </button>
            </div>
          </div>
        </div>
      </footer>

      {/* Navigation Overlay */}
      <NavMenuOverlay
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        lang={lang}
        onSetLang={handleSetLang}
        t={t}
        clockText={`${clock.time} · ${clock.date}`}
        onScrollTo={scrollToId}
        onOpenContact={() => openQuoteModal()}
      />

      {/* Quotation Request Modal */}
      <RequestQuotationModal
        open={quoteOpen}
        onClose={() => setQuoteOpen(false)}
        t={t}
        initialService={quoteInitService}
        initialBudget={quoteInitBudget}
        formConfig={cmsSite?.forms?.[0]}
        langCode={lang}
      />

      {/* Service Detail Modal */}
      <ServiceDetailModal
        serviceId={activeServiceId}
        onClose={() => setActiveServiceId(null)}
        t={t}
        onRequestQuote={(title) => openQuoteModal(title)}
      />

      {/* Legal Modal */}
      <LegalModal legalKey={legalKey} onClose={() => setLegalKey(null)} t={t} />

      {/* PIN-Only Admin Login Gate */}
      <AdminAuthModal
        open={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onSuccess={() => {
          setAdminAuthed(true);
          setAuthModalOpen(false);
          setAdminPanelOpen(true);
        }}
      />

      {/* Master 28-Module Admin Dashboard */}
      <AdminDashboardShell
        open={adminPanelOpen}
        onClose={() => setAdminPanelOpen(false)}
        onSignOut={async () => {
          await cmsApi.logout().catch(() => {});
          setMemoryBearerToken(null);
          setAdminAuthed(false);
          setAdminPanelOpen(false);
        }}
        onSiteSynced={(next) => setCmsSite(next)}
      />
    </div>
  );
}
