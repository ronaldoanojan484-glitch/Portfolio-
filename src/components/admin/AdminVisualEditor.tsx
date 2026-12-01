import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Copy,
  Eye,
  EyeOff,
  Globe,
  Monitor,
  Plus,
  RotateCcw,
  Save,
  Smartphone,
  Sparkles,
  Trash2,
} from 'lucide-react';
import type {
  AdminStatePayload,
  BackgroundConfig,
  CmsPage,
  CmsSection,
  LangCode,
} from '../../types/cms';
import { cmsApi } from '../../services/cmsApi';

interface Props {
  tab:
    | 'overview'
    | 'status'
    | 'editor'
    | 'pages'
    | 'design'
    | 'theme'
    | 'backgrounds';
  state: AdminStatePayload;
  onUpdate: (next: AdminStatePayload) => void;
  onNavigate: (tab: string) => void;
  notify: (msg: string) => void;
}

export const AdminVisualEditor: React.FC<Props> = ({
  tab,
  state,
  onUpdate,
  onNavigate,
  notify,
}) => {
  const [busy, setBusy] = useState(false);
  const [previewDevice, setPreviewDevice] = useState<'desktop' | 'mobile'>('desktop');
  const [editLang, setEditLang] = useState<LangCode>('en');
  const [dragSectionIdx, setDragSectionIdx] = useState<number | null>(null);

  // Local editable drafts synced when saving
  const [siteDraft, setSiteDraft] = useState(state.site);
  const [themeDraft, setThemeDraft] = useState(state.theme);
  const [pagesDraft, setPagesDraft] = useState<CmsPage[]>(state.pages);
  const [bgDraft, setBgDraft] = useState<BackgroundConfig[]>(state.backgrounds);

  const homePageIdx = Math.max(
    0,
    pagesDraft.findIndex((p) => p.slug === '/' || p.id === 'page_home')
  );
  const homePage = pagesDraft[homePageIdx] || pagesDraft[0];

  const runSave = async (fn: () => Promise<AdminStatePayload>, msg: string) => {
    setBusy(true);
    try {
      const next = await fn();
      onUpdate(next);
      setSiteDraft(next.site);
      setThemeDraft(next.theme);
      setPagesDraft(next.pages);
      setBgDraft(next.backgrounds);
      notify(msg);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Save failed');
    } finally {
      setBusy(false);
    }
  };

  if (tab === 'overview') {
    const newMsgs = state.messages.filter((m) => m.status === 'New').length;
    const publishedPages = state.pages.filter((p) => !p.deletedAt && p.status === 'published').length;
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl sm:text-2xl font-semibold text-white">Studio Command Overview</h2>
            <p className="text-sm text-white/60 mt-0.5">
              Archetype: <span className="text-[#cf8047] font-medium uppercase">{state.site.activeArchetype.replace('_', ' ')}</span> · Status:{' '}
              <span className={state.site.status === 'live' ? 'text-emerald-400' : 'text-amber-400'}>
                {state.site.status.toUpperCase()}
              </span>
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => onNavigate('editor')}
              className="min-h-[2.75rem] px-4 rounded-full accent-glow-btn text-xs font-semibold inline-flex items-center gap-2"
            >
              <Sparkles className="w-4 h-4" />
              <span>Open Visual Editor</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('ai')}
              className="min-h-[2.75rem] px-4 rounded-full border border-[#cf8047]/40 bg-white/5 hover:bg-white/10 text-xs font-semibold text-[#f6c9a5]"
            >
              AI Draft Studio
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
          {[
            { label: 'Total Visits', value: state.analytics.totalVisits, sub: 'Tracked sessions' },
            { label: 'New Enquiries', value: newMsgs, sub: `${state.messages.length} total messages` },
            { label: 'Published Pages', value: publishedPages, sub: `${state.domainItems.length} domain items` },
            { label: 'Media & Backups', value: state.storageStats.mediaCount, sub: `${state.storageStats.backupCount} verified snapshots` },
          ].map((stat) => (
            <div key={stat.label} className="admin-obsidian-card rounded-2xl p-4">
              <div className="text-xs text-white/55">{stat.label}</div>
              <div className="text-2xl sm:text-3xl font-bold text-[#cf8047] tabular-nums mt-1">
                {stat.value}
              </div>
              <div className="text-[0.75rem] text-white/50 mt-1">{stat.sub}</div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="admin-obsidian-card rounded-2xl p-5">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-white">Recent Customer Enquiries</h3>
              <button
                type="button"
                onClick={() => onNavigate('messages')}
                className="text-xs text-[#cf8047] hover:underline"
              >
                Open Inbox
              </button>
            </div>
            {state.messages.length === 0 ? (
              <p className="text-sm text-white/50 py-6 text-center">No customer messages yet.</p>
            ) : (
              <div className="space-y-2.5">
                {state.messages.slice(0, 4).map((m) => (
                  <div
                    key={m.id}
                    className="p-3 rounded-xl bg-white/5 border border-white/10 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-white truncate">{m.name}</div>
                      <div className="text-xs text-white/55 truncate">
                        {m.serviceCategory} · {m.budgetRange}
                      </div>
                    </div>
                    <span className="px-2.5 py-1 rounded-full text-[0.7rem] bg-[#cf8047]/20 text-[#f6c9a5] shrink-0">
                      {m.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="admin-obsidian-card rounded-2xl p-5">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-white">Security & Audit Pulse</h3>
              <button
                type="button"
                onClick={() => onNavigate('security')}
                className="text-xs text-[#cf8047] hover:underline"
              >
                Security Centre
              </button>
            </div>
            <div className="space-y-2.5 text-xs">
              <div className="flex justify-between py-2 border-b border-white/10">
                <span className="text-white/60">2FA Authenticator</span>
                <span className={state.security.twoFactorEnabled ? 'text-emerald-400' : 'text-white/75'}>
                  {state.security.twoFactorEnabled ? 'Enabled' : 'Optional (Off)'}
                </span>
              </div>
              <div className="flex justify-between py-2 border-b border-white/10">
                <span className="text-white/60">Active Admin Sessions</span>
                <span className="text-white tabular-nums">{state.security.activeSessions.length}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-white/10">
                <span className="text-white/60">Failed Login Alerts</span>
                <span className="text-[#cf8047] tabular-nums">{state.security.failedAlertCount}</span>
              </div>
              <div className="flex justify-between py-2">
                <span className="text-white/60">Visual Glow & Animations</span>
                <span className="text-white">
                  {state.theme.tokens.glowEffects ? 'Glow Active' : 'Minimal'} ·{' '}
                  {state.theme.tokens.scrollAnimations ? 'Motion On' : 'Reduced'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (tab === 'status') {
    return (
      <div className="space-y-5 max-w-3xl">
        <h2 className="text-xl font-semibold text-white">Website Status & Availability</h2>
        <div className="admin-obsidian-card rounded-2xl p-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {(['live', 'maintenance'] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setSiteDraft({ ...siteDraft, status: mode })}
                className={`p-4 rounded-xl border text-left transition-all min-h-[4.5rem] ${
                  siteDraft.status === mode
                    ? 'border-[#cf8047] bg-[#cf8047]/15 text-white'
                    : 'border-white/10 bg-white/5 text-white/70 hover:bg-white/10'
                }`}
              >
                <div className="text-sm font-semibold capitalize">{mode} Mode</div>
                <div className="text-xs text-white/60 mt-1">
                  {mode === 'live'
                    ? 'Public visitors view your full interactive website.'
                    : 'Displays a branded maintenance screen while keeping 5-tap Admin access active.'}
                </div>
              </button>
            ))}
          </div>

          <div className="space-y-3">
            <label className="block">
              <span className="text-xs text-white/65">Maintenance Message (English)</span>
              <input
                type="text"
                value={siteDraft.maintenanceMessage.en}
                onChange={(e) =>
                  setSiteDraft({
                    ...siteDraft,
                    maintenanceMessage: { ...siteDraft.maintenanceMessage, en: e.target.value },
                  })
                }
                className="mt-1 w-full min-h-[2.75rem] rounded-xl bg-white/5 border border-white/15 px-3.5 text-sm text-white outline-none focus:border-[#cf8047]"
              />
            </label>
            <label className="block">
              <span className="text-xs text-white/65">Maintenance Message (Tamil)</span>
              <input
                type="text"
                value={siteDraft.maintenanceMessage.ta}
                onChange={(e) =>
                  setSiteDraft({
                    ...siteDraft,
                    maintenanceMessage: { ...siteDraft.maintenanceMessage, ta: e.target.value },
                  })
                }
                className="mt-1 w-full min-h-[2.75rem] rounded-xl bg-white/5 border border-white/15 px-3.5 text-sm text-white outline-none focus:border-[#cf8047]"
              />
            </label>
            <label className="block">
              <span className="text-xs text-white/65">Maintenance Message (Sinhala)</span>
              <input
                type="text"
                value={siteDraft.maintenanceMessage.si}
                onChange={(e) =>
                  setSiteDraft({
                    ...siteDraft,
                    maintenanceMessage: { ...siteDraft.maintenanceMessage, si: e.target.value },
                  })
                }
                className="mt-1 w-full min-h-[2.75rem] rounded-xl bg-white/5 border border-white/15 px-3.5 text-sm text-white outline-none focus:border-[#cf8047]"
              />
            </label>
          </div>

          <button
            type="button"
            disabled={busy}
            onClick={() => runSave(() => cmsApi.updateSite(siteDraft), 'Website status saved')}
            className="min-h-[2.75rem] px-5 rounded-full accent-glow-btn text-xs font-semibold inline-flex items-center gap-2"
          >
            <Save className="w-4 h-4" />
            <span>Save Status Settings</span>
          </button>
        </div>
      </div>
    );
  }

  if (tab === 'editor') {
    const sections = [...(homePage?.sections || [])].sort((a, b) => a.sortOrder - b.sortOrder);

    const updateSections = (nextSections: CmsSection[]) => {
      const normalized = nextSections.map((s, idx) => ({ ...s, sortOrder: idx + 1 }));
      const nextPages = pagesDraft.map((p, idx) =>
        idx === homePageIdx ? { ...p, sections: normalized } : p
      );
      setPagesDraft(nextPages);
    };

    const moveSection = (idx: number, dir: -1 | 1) => {
      const target = idx + dir;
      if (target < 0 || target >= sections.length) return;
      const copy = [...sections];
      const [item] = copy.splice(idx, 1);
      copy.splice(target, 0, item);
      updateSections(copy);
    };

    const heroSection = sections.find((s) => s.type === 'hero');
    const heroContent = (heroSection?.content[editLang] || {}) as Record<string, string>;

    const updateHeroField = (key: string, val: string) => {
      if (!heroSection) return;
      const nextSections = sections.map((s) =>
        s.id === heroSection.id
          ? {
              ...s,
              content: {
                ...s.content,
                [editLang]: {
                  ...s.content[editLang],
                  [key]: val,
                },
              },
            }
          : s
      );
      updateSections(nextSections);
    };

    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold text-white">Visual Website Editor</h2>
            <p className="text-xs text-white/60">
              Reorder sections via drag or arrows, edit trilingual hero copy, and preview glow & theme live.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-xl bg-white/5 border border-white/10 p-1">
              <button
                type="button"
                onClick={() => setPreviewDevice('desktop')}
                className={`min-h-[2.25rem] px-3 rounded-lg text-xs inline-flex items-center gap-1.5 ${
                  previewDevice === 'desktop' ? 'bg-[#cf8047] text-black font-semibold' : 'text-white/70'
                }`}
              >
                <Monitor className="w-3.5 h-3.5" />
                <span>Desktop</span>
              </button>
              <button
                type="button"
                onClick={() => setPreviewDevice('mobile')}
                className={`min-h-[2.25rem] px-3 rounded-lg text-xs inline-flex items-center gap-1.5 ${
                  previewDevice === 'mobile' ? 'bg-[#cf8047] text-black font-semibold' : 'text-white/70'
                }`}
              >
                <Smartphone className="w-3.5 h-3.5" />
                <span>Mobile</span>
              </button>
            </div>
            <button
              type="button"
              disabled={busy}
              onClick={async () => {
                setBusy(true);
                try {
                  await cmsApi.updateTheme(themeDraft);
                  const next = await cmsApi.savePages(pagesDraft);
                  onUpdate(next);
                  notify('Visual editor changes published');
                } catch (e) {
                  notify(e instanceof Error ? e.message : 'Save failed');
                } finally {
                  setBusy(false);
                }
              }}
              className="min-h-[2.5rem] px-4 rounded-full accent-glow-btn text-xs font-semibold inline-flex items-center gap-2"
            >
              <Save className="w-4 h-4" />
              <span>Publish Visual Edits</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
          {/* Left Controls */}
          <div className="xl:col-span-5 space-y-4">
            <div className="admin-obsidian-card rounded-2xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-white">Section Order & Visibility</h3>
                <span className="text-[0.7rem] text-white/50">Drag or use arrows</span>
              </div>
              <div className="space-y-2 max-h-[22rem] overflow-y-auto pr-1">
                {sections.map((sec, idx) => (
                  <div
                    key={sec.id}
                    draggable
                    onDragStart={() => setDragSectionIdx(idx)}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={() => {
                      if (dragSectionIdx === null || dragSectionIdx === idx) return;
                      const copy = [...sections];
                      const [moved] = copy.splice(dragSectionIdx, 1);
                      copy.splice(idx, 0, moved);
                      updateSections(copy);
                      setDragSectionIdx(null);
                    }}
                    className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-white/5 border border-white/10 cursor-grab"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-white truncate">{sec.label}</div>
                      <div className="text-[0.68rem] text-white/50 uppercase">{sec.type}</div>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => moveSection(idx, -1)}
                        className="w-8 h-8 grid place-items-center rounded-lg bg-white/5 hover:bg-white/15 text-white/75"
                        aria-label="Move section up"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveSection(idx, 1)}
                        className="w-8 h-8 grid place-items-center rounded-lg bg-white/5 hover:bg-white/15 text-white/75"
                        aria-label="Move section down"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          updateSections(
                            sections.map((s) => (s.id === sec.id ? { ...s, visible: !s.visible } : s))
                          )
                        }
                        className={`w-8 h-8 grid place-items-center rounded-lg ${
                          sec.visible
                            ? 'bg-[#cf8047]/20 text-[#cf8047]'
                            : 'bg-white/5 text-white/40'
                        }`}
                        aria-label="Toggle section visibility"
                      >
                        {sec.visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {heroSection && (
              <div className="admin-obsidian-card rounded-2xl p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-white">Live Hero Copy</h3>
                  <div className="inline-flex rounded-lg bg-white/5 p-0.5">
                    {(['en', 'ta', 'si'] as LangCode[]).map((l) => (
                      <button
                        key={l}
                        type="button"
                        onClick={() => setEditLang(l)}
                        className={`px-2 py-1 rounded text-[0.7rem] font-semibold uppercase ${
                          editLang === l ? 'bg-[#cf8047] text-black' : 'text-white/60'
                        }`}
                      >
                        {l}
                      </button>
                    ))}
                  </div>
                </div>
                <input
                  type="text"
                  value={heroContent.headlineLine1 || ''}
                  onChange={(e) => updateHeroField('headlineLine1', e.target.value)}
                  placeholder="Headline line 1"
                  className="w-full min-h-[2.5rem] rounded-xl bg-white/5 border border-white/15 px-3 text-xs text-white outline-none focus:border-[#cf8047]"
                />
                <input
                  type="text"
                  value={heroContent.headlineLine2 || ''}
                  onChange={(e) => updateHeroField('headlineLine2', e.target.value)}
                  placeholder="Headline line 2"
                  className="w-full min-h-[2.5rem] rounded-xl bg-white/5 border border-white/15 px-3 text-xs text-white outline-none focus:border-[#cf8047]"
                />
                <input
                  type="text"
                  value={heroContent.headlineLine3 || ''}
                  onChange={(e) => updateHeroField('headlineLine3', e.target.value)}
                  placeholder="Headline line 3"
                  className="w-full min-h-[2.5rem] rounded-xl bg-white/5 border border-white/15 px-3 text-xs text-white outline-none focus:border-[#cf8047]"
                />
                <textarea
                  rows={2}
                  value={heroContent.subtitle || ''}
                  onChange={(e) => updateHeroField('subtitle', e.target.value)}
                  placeholder="Subtitle"
                  className="w-full rounded-xl bg-white/5 border border-white/15 p-3 text-xs text-white outline-none focus:border-[#cf8047]"
                />
                <div className="grid grid-cols-2 gap-2">
                  <label className="text-[0.7rem] text-white/60">
                    Accent Glow
                    <input
                      type="color"
                      value={themeDraft.tokens.accentFrom}
                      onChange={(e) =>
                        setThemeDraft({
                          ...themeDraft,
                          tokens: { ...themeDraft.tokens, accentFrom: e.target.value },
                        })
                      }
                      className="mt-1 block w-full h-9 rounded-lg bg-transparent cursor-pointer"
                    />
                  </label>
                  <label className="text-[0.7rem] text-white/60">
                    Glow Effects
                    <button
                      type="button"
                      onClick={() =>
                        setThemeDraft({
                          ...themeDraft,
                          tokens: {
                            ...themeDraft.tokens,
                            glowEffects: !themeDraft.tokens.glowEffects,
                          },
                        })
                      }
                      className={`mt-1 w-full h-9 rounded-lg text-xs font-semibold border ${
                        themeDraft.tokens.glowEffects
                          ? 'border-[#cf8047] bg-[#cf8047]/20 text-[#f6c9a5]'
                          : 'border-white/15 bg-white/5 text-white/60'
                      }`}
                    >
                      {themeDraft.tokens.glowEffects ? 'Enabled' : 'Disabled'}
                    </button>
                  </label>
                </div>
              </div>
            )}
          </div>

          {/* Right Live Preview */}
          <div className="xl:col-span-7 admin-obsidian-card rounded-2xl p-4 flex flex-col items-center">
            <div className="w-full flex items-center justify-between text-xs text-white/55 mb-3">
              <span>Live Interactive Preview ({editLang.toUpperCase()})</span>
              <span>{sections.filter((s) => s.visible).length} active sections</span>
            </div>
            <div
              className={`rounded-2xl overflow-hidden border border-white/15 transition-all duration-300 ${
                previewDevice === 'mobile' ? 'w-[340px]' : 'w-full'
              }`}
              style={{
                background: themeDraft.mode === 'dark' ? '#0a0a0a' : themeDraft.tokens.background,
                color: themeDraft.mode === 'dark' ? '#ffffff' : themeDraft.tokens.foreground,
              }}
            >
              <div
                className="p-6 border-b border-black/10"
                style={{
                  background: `radial-gradient(circle at 85% 20%, ${themeDraft.tokens.accentFrom}33, transparent 55%), ${
                    themeDraft.mode === 'dark' ? '#141414' : '#ecebe9'
                  }`,
                }}
              >
                <div className="text-[0.65rem] font-bold uppercase tracking-widest" style={{ color: themeDraft.tokens.accent }}>
                  {heroContent.eyebrow || state.site.name}
                </div>
                <div className="text-xl sm:text-2xl font-bold leading-tight mt-2">
                  {heroContent.headlineLine1} {heroContent.headlineLine2} {heroContent.headlineLine3}
                </div>
                <p className="text-xs opacity-75 mt-2 leading-relaxed">{heroContent.subtitle}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <span
                    className="px-4 py-2 rounded-full text-xs font-semibold text-white"
                    style={{
                      background: `linear-gradient(135deg, ${themeDraft.tokens.accentFrom}, ${themeDraft.tokens.accentTo})`,
                      boxShadow: themeDraft.tokens.glowEffects
                        ? `0 0 20px ${themeDraft.tokens.accentFrom}66`
                        : 'none',
                    }}
                  >
                    {heroContent.ctaPrimary || 'Request Quotation'}
                  </span>
                </div>
              </div>
              <div className="p-4 space-y-2 max-h-[22rem] overflow-y-auto">
                {sections
                  .filter((s) => s.visible && s.type !== 'hero')
                  .map((s) => (
                    <div
                      key={s.id}
                      className="p-3 rounded-xl border border-black/10 flex items-center justify-between text-xs"
                      style={{
                        borderRadius: `${Math.min(20, themeDraft.tokens.borderRadiusPx)}px`,
                        background: themeDraft.mode === 'dark' ? 'rgba(255,255,255,0.05)' : '#f7f4ec',
                      }}
                    >
                      <span className="font-semibold">{s.label}</span>
                      <span className="opacity-55 uppercase text-[0.65rem]">{s.type}</span>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (tab === 'pages') {
    const addPage = () => {
      const id = `page_${Date.now()}`;
      const newPage: CmsPage = {
        id,
        slug: `/page-${pagesDraft.length + 1}`,
        title: { en: 'New Page', ta: 'புதிய பக்கம்', si: 'නව පිටුව' },
        template: 'standard',
        status: 'draft',
        sortOrder: pagesDraft.length + 1,
        deletedAt: null,
        seo: {
          metaTitle: 'New Page | AAC Royal Art Creation',
          metaDescription: '',
          keywords: '',
          canonicalUrl: `/page-${pagesDraft.length + 1}`,
          ogTitle: '',
          ogDescription: '',
          indexingEnabled: true,
        },
        sections: [],
      };
      setPagesDraft([...pagesDraft, newPage]);
    };

    const duplicatePage = (p: CmsPage) => {
      const copy: CmsPage = {
        ...structuredClone(p),
        id: `page_${Date.now()}`,
        slug: `${p.slug === '/' ? '/home' : p.slug}-copy`,
        title: { ...p.title, en: `${p.title.en} (Copy)` },
        status: 'draft',
        sortOrder: pagesDraft.length + 1,
      };
      setPagesDraft([...pagesDraft, copy]);
    };

    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-semibold text-white">Page Manager</h2>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={addPage}
              className="min-h-[2.625rem] px-4 rounded-full border border-white/20 bg-white/5 hover:bg-white/10 text-xs font-semibold text-white inline-flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>Add Page</span>
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => runSave(() => cmsApi.savePages(pagesDraft), 'Pages saved')}
              className="min-h-[2.625rem] px-4 rounded-full accent-glow-btn text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <Save className="w-4 h-4" />
              <span>Save All Pages</span>
            </button>
          </div>
        </div>

        <div className="space-y-3">
          {pagesDraft.map((p, idx) => (
            <div key={p.id} className="admin-obsidian-card rounded-2xl p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Globe className="w-4 h-4 text-[#cf8047]" />
                  <span className="text-sm font-semibold text-white">{p.title.en}</span>
                  <span className="text-xs text-white/50">{p.slug}</span>
                  {p.deletedAt && (
                    <span className="px-2 py-0.5 rounded bg-red-500/20 text-red-300 text-[0.68rem]">
                      Trash
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={p.status}
                    onChange={(e) =>
                      setPagesDraft(
                        pagesDraft.map((item, i) =>
                          i === idx
                            ? { ...item, status: e.target.value as CmsPage['status'] }
                            : item
                        )
                      )
                    }
                    className="min-h-[2.25rem] px-2.5 rounded-lg bg-[#0a0a0a] border border-white/15 text-xs text-white"
                  >
                    <option value="published">Published</option>
                    <option value="draft">Draft</option>
                    <option value="hidden">Hidden</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => duplicatePage(p)}
                    className="min-h-[2.25rem] px-2.5 rounded-lg bg-white/5 hover:bg-white/10 text-xs text-white/80 inline-flex items-center gap-1"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>Duplicate</span>
                  </button>
                  {p.slug !== '/' && (
                    <button
                      type="button"
                      onClick={() =>
                        setPagesDraft(
                          pagesDraft.map((item, i) =>
                            i === idx
                              ? { ...item, deletedAt: item.deletedAt ? null : new Date().toISOString() }
                              : item
                          )
                        )
                      }
                      className="min-h-[2.25rem] px-2.5 rounded-lg bg-white/5 hover:bg-red-500/20 text-xs text-red-300 inline-flex items-center gap-1"
                    >
                      {p.deletedAt ? <RotateCcw className="w-3.5 h-3.5" /> : <Trash2 className="w-3.5 h-3.5" />}
                      <span>{p.deletedAt ? 'Restore' : 'Delete'}</span>
                    </button>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
                <input
                  type="text"
                  value={p.title.en}
                  onChange={(e) =>
                    setPagesDraft(
                      pagesDraft.map((item, i) =>
                        i === idx ? { ...item, title: { ...item.title, en: e.target.value } } : item
                      )
                    )
                  }
                  placeholder="Title (EN)"
                  className="min-h-[2.5rem] rounded-xl bg-white/5 border border-white/15 px-3 text-xs text-white"
                />
                <input
                  type="text"
                  value={p.slug}
                  disabled={p.slug === '/'}
                  onChange={(e) =>
                    setPagesDraft(
                      pagesDraft.map((item, i) => (i === idx ? { ...item, slug: e.target.value } : item))
                    )
                  }
                  placeholder="/slug"
                  className="min-h-[2.5rem] rounded-xl bg-white/5 border border-white/15 px-3 text-xs text-white disabled:opacity-50"
                />
                <select
                  value={p.template}
                  onChange={(e) =>
                    setPagesDraft(
                      pagesDraft.map((item, i) =>
                        i === idx
                          ? { ...item, template: e.target.value as CmsPage['template'] }
                          : item
                      )
                    )
                  }
                  className="min-h-[2.5rem] rounded-xl bg-[#0a0a0a] border border-white/15 px-3 text-xs text-white"
                >
                  <option value="landing">Landing Template</option>
                  <option value="standard">Standard Page</option>
                  <option value="gallery">Gallery Page</option>
                  <option value="booking">Booking Page</option>
                  <option value="blog">Blog Template</option>
                </select>
                <input
                  type="datetime-local"
                  value={p.scheduledAt || ''}
                  onChange={(e) =>
                    setPagesDraft(
                      pagesDraft.map((item, i) =>
                        i === idx ? { ...item, scheduledAt: e.target.value } : item
                      )
                    )
                  }
                  className="min-h-[2.5rem] rounded-xl bg-white/5 border border-white/15 px-3 text-xs text-white"
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (tab === 'design' || tab === 'theme') {
    return (
      <div className="space-y-5 max-w-4xl">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-semibold text-white">
            {tab === 'design' ? 'Design, Animations & Glow Manager' : 'Theme & Token Manager'}
          </h2>
          <button
            type="button"
            disabled={busy}
            onClick={() => runSave(() => cmsApi.updateTheme(themeDraft), 'Theme & design tokens updated')}
            className="min-h-[2.625rem] px-5 rounded-full accent-glow-btn text-xs font-semibold inline-flex items-center gap-2"
          >
            <Save className="w-4 h-4" />
            <span>Save {tab === 'design' ? 'Design' : 'Theme'}</span>
          </button>
        </div>

        <div className="admin-obsidian-card rounded-2xl p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <label className="text-xs text-white/70">
            Theme Mode
            <select
              value={themeDraft.mode}
              onChange={(e) =>
                setThemeDraft({ ...themeDraft, mode: e.target.value as 'light' | 'dark' })
              }
              className="mt-1 w-full min-h-[2.75rem] rounded-xl bg-[#0a0a0a] border border-white/15 px-3 text-sm text-white"
            >
              <option value="light">Editorial Ivory / Light</option>
              <option value="dark">Obsidian Royal Dark</option>
            </select>
          </label>
          <label className="text-xs text-white/70">
            Font Scale ({themeDraft.tokens.fontSizeScale}x)
            <input
              type="range"
              min="0.9"
              max="1.15"
              step="0.05"
              value={themeDraft.tokens.fontSizeScale}
              onChange={(e) =>
                setThemeDraft({
                  ...themeDraft,
                  tokens: { ...themeDraft.tokens, fontSizeScale: Number(e.target.value) },
                })
              }
              className="mt-3 w-full accent-[#cf8047]"
            />
          </label>
          <label className="text-xs text-white/70">
            Border Radius ({themeDraft.tokens.borderRadiusPx}px)
            <input
              type="range"
              min="8"
              max="36"
              step="2"
              value={themeDraft.tokens.borderRadiusPx}
              onChange={(e) =>
                setThemeDraft({
                  ...themeDraft,
                  tokens: { ...themeDraft.tokens, borderRadiusPx: Number(e.target.value) },
                })
              }
              className="mt-3 w-full accent-[#cf8047]"
            />
          </label>

          {[
            { label: 'Primary Background', key: 'background' as const },
            { label: 'Text Foreground', key: 'foreground' as const },
            { label: 'Brand Accent', key: 'accent' as const },
            { label: 'Glow Gradient Start', key: 'accentFrom' as const },
            { label: 'Glow Gradient End', key: 'accentTo' as const },
            { label: 'Surface Card', key: 'surface' as const },
          ].map((c) => (
            <label key={c.key} className="text-xs text-white/70 flex items-center justify-between gap-3 p-3 rounded-xl bg-white/5 border border-white/10">
              <span>{c.label}</span>
              <input
                type="color"
                value={themeDraft.tokens[c.key]}
                onChange={(e) =>
                  setThemeDraft({
                    ...themeDraft,
                    tokens: { ...themeDraft.tokens, [c.key]: e.target.value },
                  })
                }
                className="w-10 h-8 rounded bg-transparent cursor-pointer"
              />
            </label>
          ))}
        </div>

        <div className="admin-obsidian-card rounded-2xl p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {(
            [
              ['glowEffects', 'Gold & Radial Glow Effects'],
              ['scrollAnimations', 'Scroll Reveal Motion'],
              ['loadingAnimation', 'Startup Loader Curtain'],
              ['threeDEffects', '3D Canvas & Hover Depth'],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() =>
                setThemeDraft({
                  ...themeDraft,
                  tokens: { ...themeDraft.tokens, [key]: !themeDraft.tokens[key] },
                })
              }
              className={`p-3.5 rounded-xl border text-left transition-all ${
                themeDraft.tokens[key]
                  ? 'border-[#cf8047] bg-[#cf8047]/15 text-white'
                  : 'border-white/10 bg-white/5 text-white/55'
              }`}
            >
              <div className="text-xs font-semibold">{label}</div>
              <div className="text-[0.7rem] mt-1">
                {themeDraft.tokens[key] ? 'Active' : 'Off'}
              </div>
            </button>
          ))}
        </div>
      </div>
    );
  }

  // Backgrounds Manager
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-semibold text-white">Background Manager</h2>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() =>
              setBgDraft([
                ...bgDraft,
                {
                  id: `bg_${Date.now()}`,
                  scope: 'section',
                  label: 'Custom Section Backdrop',
                  bgType: 'gradient',
                  value: 'linear-gradient(135deg, #0a0a0a 0%, #2a180d 100%)',
                  mobileValue: '#0a0a0a',
                  position: 'center',
                  size: 'cover',
                  overlayColor: '#000000',
                  overlayOpacity: 0.25,
                  blurPx: 0,
                  parallax: false,
                },
              ])
            }
            className="min-h-[2.625rem] px-4 rounded-full border border-white/20 bg-white/5 text-xs font-semibold text-white inline-flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Add Layer</span>
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => runSave(() => cmsApi.updateBackgrounds(bgDraft), 'Backgrounds saved')}
            className="min-h-[2.625rem] px-5 rounded-full accent-glow-btn text-xs font-semibold inline-flex items-center gap-2"
          >
            <Save className="w-4 h-4" />
            <span>Save Backgrounds</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {bgDraft.map((bg, idx) => (
          <div key={bg.id} className="admin-obsidian-card rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-white">{bg.label}</span>
              <span className="px-2 py-0.5 rounded bg-[#cf8047]/20 text-[#f6c9a5] text-[0.68rem] uppercase">
                {bg.scope}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <select
                value={bg.bgType}
                onChange={(e) =>
                  setBgDraft(
                    bgDraft.map((item, i) =>
                      i === idx
                        ? { ...item, bgType: e.target.value as BackgroundConfig['bgType'] }
                        : item
                    )
                  )
                }
                className="min-h-[2.5rem] rounded-xl bg-[#0a0a0a] border border-white/15 px-3 text-xs text-white"
              >
                <option value="color">Solid Color</option>
                <option value="gradient">CSS Gradient</option>
                <option value="image">Image URL / Upload</option>
                <option value="video">Video URL / Upload</option>
              </select>
              <select
                value={bg.mediaId || ''}
                onChange={(e) => {
                  const chosen = state.media.find((m) => m.id === e.target.value);
                  setBgDraft(
                    bgDraft.map((item, i) =>
                      i === idx
                        ? {
                            ...item,
                            mediaId: e.target.value,
                            value: chosen?.url || item.value,
                            mobileValue: chosen?.mobileUrl || chosen?.url || item.mobileValue,
                          }
                        : item
                    )
                  );
                }}
                className="min-h-[2.5rem] rounded-xl bg-[#0a0a0a] border border-white/15 px-3 text-xs text-white"
              >
                <option value="">Select Uploaded Media (Optional)</option>
                {state.media.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.title} ({m.type})
                  </option>
                ))}
              </select>
            </div>
            <input
              type="text"
              value={bg.value}
              onChange={(e) =>
                setBgDraft(
                  bgDraft.map((item, i) => (i === idx ? { ...item, value: e.target.value } : item))
                )
              }
              placeholder="Hex, gradient, or media URL"
              className="w-full min-h-[2.5rem] rounded-xl bg-white/5 border border-white/15 px-3 text-xs text-white"
            />
            <div className="grid grid-cols-3 gap-2 text-xs text-white/65">
              <label>
                Overlay ({Math.round(bg.overlayOpacity * 100)}%)
                <input
                  type="range"
                  min="0"
                  max="0.9"
                  step="0.05"
                  value={bg.overlayOpacity}
                  onChange={(e) =>
                    setBgDraft(
                      bgDraft.map((item, i) =>
                        i === idx ? { ...item, overlayOpacity: Number(e.target.value) } : item
                      )
                    )
                  }
                  className="w-full accent-[#cf8047]"
                />
              </label>
              <label>
                Blur ({bg.blurPx}px)
                <input
                  type="range"
                  min="0"
                  max="20"
                  step="1"
                  value={bg.blurPx}
                  onChange={(e) =>
                    setBgDraft(
                      bgDraft.map((item, i) =>
                        i === idx ? { ...item, blurPx: Number(e.target.value) } : item
                      )
                    )
                  }
                  className="w-full accent-[#cf8047]"
                />
              </label>
              <button
                type="button"
                onClick={() =>
                  setBgDraft(
                    bgDraft.map((item, i) =>
                      i === idx ? { ...item, parallax: !item.parallax } : item
                    )
                  )
                }
                className={`rounded-xl border text-xs font-semibold ${
                  bg.parallax
                    ? 'border-[#cf8047] bg-[#cf8047]/20 text-[#f6c9a5]'
                    : 'border-white/15 bg-white/5 text-white/60'
                }`}
              >
                {bg.parallax ? 'Parallax On' : 'Static'}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
