import React, { useState } from 'react';
import {
  AlertTriangle,
  BarChart3,
  Bot,
  CheckCircle2,
  Link2,
  Save,
  Sparkles,
} from 'lucide-react';
import type { AdminStatePayload, LangCode, SeoAeoGeoConfig } from '../../types/cms';
import { cmsApi } from '../../services/cmsApi';

interface Props {
  tab: 'seo' | 'aeo' | 'geo' | 'analytics' | 'ai';
  state: AdminStatePayload;
  onUpdate: (next: AdminStatePayload) => void;
  notify: (msg: string) => void;
}

export const AdminDiscoveryAi: React.FC<Props> = ({ tab, state, onUpdate, notify }) => {
  const [busy, setBusy] = useState(false);
  const [seoDraft, setSeoDraft] = useState<SeoAeoGeoConfig>(state.seoAeoGeo);
  const homePage = state.pages.find((p) => p.slug === '/') || state.pages[0];
  const [homeSeo, setHomeSeo] = useState(homePage?.seo);

  // AI Assistant state
  const [aiTask, setAiTask] = useState<
    | 'write_content'
    | 'improve_content'
    | 'seo_meta'
    | 'category_desc'
    | 'generate_faqs'
    | 'layout_improvements'
    | 'image_suggestions'
    | 'accessibility_perf_audit'
  >('write_content');
  const [aiLang, setAiLang] = useState<LangCode>('en');
  const [aiContext, setAiContext] = useState(
    'AAC Royal Art Creation studio websites, trilingual wedding invitations, and QR identity cards in Sri Lanka.'
  );
  const [aiDraft, setAiDraft] = useState('');
  const [aiDisclaimer, setAiDisclaimer] = useState('');

  if (tab === 'seo') {
    return (
      <div className="space-y-5 max-w-4xl">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-semibold text-white">SEO Manager & Live SERP Preview</h2>
          <button
            type="button"
            disabled={busy}
            onClick={async () => {
              setBusy(true);
              try {
                if (homePage && homeSeo) {
                  const updatedPages = state.pages.map((p) =>
                    p.id === homePage.id ? { ...p, seo: homeSeo } : p
                  );
                  await cmsApi.savePages(updatedPages);
                }
                const next = await cmsApi.saveSeo(seoDraft);
                onUpdate(next);
                notify('SEO configuration & meta tags saved');
              } catch (err) {
                notify(err instanceof Error ? err.message : 'SEO save failed');
              } finally {
                setBusy(false);
              }
            }}
            className="min-h-[2.625rem] px-5 rounded-full accent-glow-btn text-xs font-semibold inline-flex items-center gap-2"
          >
            <Save className="w-4 h-4" />
            <span>Save SEO</span>
          </button>
        </div>

        {homeSeo && (
          <div className="admin-obsidian-card rounded-2xl p-5 space-y-4">
            <div className="p-4 rounded-xl bg-white text-[#111111]">
              <div className="text-[0.7rem] text-emerald-700 font-medium">
                https://aacroyalart.com{homePage.slug}
              </div>
              <div className="text-base font-semibold text-blue-700 mt-0.5">
                {homeSeo.metaTitle || 'AAC Royal Art Creation'}
              </div>
              <div className="text-xs text-[#4a4a4a] mt-1 line-clamp-2">
                {homeSeo.metaDescription}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-white/70">
              <label>
                Meta Title
                <input
                  type="text"
                  value={homeSeo.metaTitle}
                  onChange={(e) => setHomeSeo({ ...homeSeo, metaTitle: e.target.value })}
                  className="mt-1 w-full min-h-[2.5rem] rounded-xl bg-white/5 border border-white/15 px-3 text-white"
                />
              </label>
              <label>
                Canonical URL
                <input
                  type="text"
                  value={homeSeo.canonicalUrl}
                  onChange={(e) => setHomeSeo({ ...homeSeo, canonicalUrl: e.target.value })}
                  className="mt-1 w-full min-h-[2.5rem] rounded-xl bg-white/5 border border-white/15 px-3 text-white"
                />
              </label>
            </div>
            <label className="block text-xs text-white/70">
              Meta Description
              <textarea
                rows={2}
                value={homeSeo.metaDescription}
                onChange={(e) => setHomeSeo({ ...homeSeo, metaDescription: e.target.value })}
                className="mt-1 w-full rounded-xl bg-white/5 border border-white/15 p-3 text-white"
              />
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-white/70">
              <label>
                OpenGraph Title
                <input
                  type="text"
                  value={homeSeo.ogTitle}
                  onChange={(e) => setHomeSeo({ ...homeSeo, ogTitle: e.target.value })}
                  className="mt-1 w-full min-h-[2.5rem] rounded-xl bg-white/5 border border-white/15 px-3 text-white"
                />
              </label>
              <label>
                Keywords
                <input
                  type="text"
                  value={homeSeo.keywords}
                  onChange={(e) => setHomeSeo({ ...homeSeo, keywords: e.target.value })}
                  className="mt-1 w-full min-h-[2.5rem] rounded-xl bg-white/5 border border-white/15 px-3 text-white"
                />
              </label>
            </div>
          </div>
        )}

        <div className="admin-obsidian-card rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-white">Sitemap & Robots.txt</span>
            <button
              type="button"
              onClick={() =>
                setSeoDraft({ ...seoDraft, sitemapEnabled: !seoDraft.sitemapEnabled })
              }
              className={`px-3 py-1.5 rounded-lg text-xs border ${
                seoDraft.sitemapEnabled
                  ? 'border-[#cf8047] bg-[#cf8047]/20 text-[#f6c9a5]'
                  : 'border-white/15 bg-white/5 text-white/55'
              }`}
            >
              /sitemap.xml: {seoDraft.sitemapEnabled ? 'Enabled' : 'Disabled'}
            </button>
          </div>
          <textarea
            rows={4}
            value={seoDraft.robotsTxt}
            onChange={(e) => setSeoDraft({ ...seoDraft, robotsTxt: e.target.value })}
            className="w-full rounded-xl bg-white/5 border border-white/15 p-3 text-xs font-mono text-white"
          />
        </div>
      </div>
    );
  }

  if (tab === 'aeo') {
    const faqs = state.domainItems.filter((d) => d.itemType === 'faq');
    return (
      <div className="space-y-4 max-w-4xl">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold text-white">AEO (Answer Engine Optimization)</h2>
            <p className="text-xs text-white/60">
              FAQs automatically inject Schema.org FAQPage structured data for voice & AI answer engines.
            </p>
          </div>
        </div>
        <div className="admin-obsidian-card rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="text-white/70">Active FAQPage Entries</span>
            <span className="text-[#cf8047] font-bold tabular-nums">{faqs.length} items</span>
          </div>
          {faqs.map((f) => (
            <div key={f.id} className="p-3.5 rounded-xl bg-white/5 border border-white/10">
              <div className="text-sm font-semibold text-white">{f.title.en}</div>
              <div className="text-xs text-white/65 mt-1">{f.description.en}</div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (tab === 'geo') {
    return (
      <div className="space-y-4 max-w-4xl">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-semibold text-white">GEO (Generative Engine Optimization)</h2>
          <button
            type="button"
            disabled={busy}
            onClick={async () => {
              setBusy(true);
              try {
                const next = await cmsApi.saveSeo(seoDraft);
                onUpdate(next);
                notify('GEO entity details saved');
              } finally {
                setBusy(false);
              }
            }}
            className="min-h-[2.625rem] px-5 rounded-full accent-glow-btn text-xs font-semibold inline-flex items-center gap-2"
          >
            <Save className="w-4 h-4" />
            <span>Save GEO Entity</span>
          </button>
        </div>

        <div className="admin-obsidian-card rounded-2xl p-5 space-y-3 text-xs text-white/70">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label>
              Organization / Brand Name
              <input
                type="text"
                value={seoDraft.organizationName}
                onChange={(e) => setSeoDraft({ ...seoDraft, organizationName: e.target.value })}
                className="mt-1 w-full min-h-[2.5rem] rounded-xl bg-white/5 border border-white/15 px-3 text-white"
              />
            </label>
            <label>
              Schema Entity Type
              <input
                type="text"
                value={seoDraft.entityType}
                onChange={(e) => setSeoDraft({ ...seoDraft, entityType: e.target.value })}
                className="mt-1 w-full min-h-[2.5rem] rounded-xl bg-white/5 border border-white/15 px-3 text-white"
              />
            </label>
            <label>
              Country
              <input
                type="text"
                value={seoDraft.country}
                onChange={(e) => setSeoDraft({ ...seoDraft, country: e.target.value })}
                className="mt-1 w-full min-h-[2.5rem] rounded-xl bg-white/5 border border-white/15 px-3 text-white"
              />
            </label>
            <label>
              City / Hub
              <input
                type="text"
                value={seoDraft.city}
                onChange={(e) => setSeoDraft({ ...seoDraft, city: e.target.value })}
                className="mt-1 w-full min-h-[2.5rem] rounded-xl bg-white/5 border border-white/15 px-3 text-white"
              />
            </label>
          </div>
          <label className="block">
            Authoritative Brand Summary (for LLM / AI Discovery)
            <textarea
              rows={3}
              value={seoDraft.authoritativeSummary}
              onChange={(e) =>
                setSeoDraft({ ...seoDraft, authoritativeSummary: e.target.value })
              }
              className="mt-1 w-full rounded-xl bg-white/5 border border-white/15 p-3 text-white"
            />
          </label>
          <label className="block">
            JSON-LD Structured Data
            <textarea
              rows={5}
              value={seoDraft.structuredDataJson}
              onChange={(e) => setSeoDraft({ ...seoDraft, structuredDataJson: e.target.value })}
              className="mt-1 w-full rounded-xl bg-white/5 border border-white/15 p-3 font-mono text-white"
            />
          </label>
        </div>
      </div>
    );
  }

  if (tab === 'analytics') {
    const a = state.analytics;
    return (
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold text-white">Analytics & Broken Link Audit</h2>
            <p className="text-xs text-white/60">Visitor telemetry, device mix, and live SSRF-safe external URL health check.</p>
          </div>
          <button
            type="button"
            disabled={busy}
            onClick={async () => {
              setBusy(true);
              try {
                const next = await cmsApi.checkBrokenLinks();
                onUpdate(next);
                notify('External portfolio & QR link check complete');
              } catch (err) {
                notify(err instanceof Error ? err.message : 'Check failed');
              } finally {
                setBusy(false);
              }
            }}
            className="min-h-[2.625rem] px-4 rounded-full accent-glow-btn text-xs font-semibold inline-flex items-center gap-2"
          >
            <Link2 className="w-4 h-4" />
            <span>{busy ? 'Checking Links...' : 'Run Broken Link Check'}</span>
          </button>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
          <div className="admin-obsidian-card rounded-2xl p-4">
            <div className="text-xs text-white/55">Total Visits</div>
            <div className="text-2xl font-bold text-[#cf8047] tabular-nums mt-1">{a.totalVisits}</div>
          </div>
          <div className="admin-obsidian-card rounded-2xl p-4">
            <div className="text-xs text-white/55">Mobile Visitors</div>
            <div className="text-2xl font-bold text-white tabular-nums mt-1">{a.devices.mobile}</div>
          </div>
          <div className="admin-obsidian-card rounded-2xl p-4">
            <div className="text-xs text-white/55">Desktop Visitors</div>
            <div className="text-2xl font-bold text-white tabular-nums mt-1">{a.devices.desktop}</div>
          </div>
          <div className="admin-obsidian-card rounded-2xl p-4">
            <div className="text-xs text-white/55">Tablet Visitors</div>
            <div className="text-2xl font-bold text-white tabular-nums mt-1">{a.devices.tablet}</div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="admin-obsidian-card rounded-2xl p-5">
            <div className="flex items-center gap-2 mb-3">
              <BarChart3 className="w-4 h-4 text-[#cf8047]" />
              <h3 className="text-sm font-semibold text-white">Page Views</h3>
            </div>
            <div className="space-y-2 text-xs">
              {Object.entries(a.pageViews).map(([p, count]) => (
                <div key={p} className="flex justify-between py-1.5 border-b border-white/10">
                  <span className="text-white/80 font-mono">{p}</span>
                  <span className="text-[#cf8047] font-bold tabular-nums">{count}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="admin-obsidian-card rounded-2xl p-5">
            <h3 className="text-sm font-semibold text-white mb-3">External Link Checker Results</h3>
            {a.brokenLinks.length === 0 ? (
              <p className="text-xs text-white/55 py-4">Click “Run Broken Link Check” to verify portfolio & QR URLs.</p>
            ) : (
              <div className="space-y-2 text-xs">
                {a.brokenLinks.map((lnk) => (
                  <div
                    key={lnk.url}
                    className="p-2.5 rounded-xl bg-white/5 border border-white/10 flex items-center justify-between gap-2"
                  >
                    <span className="truncate text-white/80">{lnk.url}</span>
                    <span className={`inline-flex items-center gap-1 shrink-0 ${lnk.ok ? 'text-emerald-400' : 'text-red-300'}`}>
                      {lnk.ok ? <CheckCircle2 className="w-3.5 h-3.5" /> : <AlertTriangle className="w-3.5 h-3.5" />}
                      <span>{lnk.status}</span>
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // AI Assistant
  const applyDraftToHeroSubtitle = async () => {
    if (!aiDraft || !homePage) return;
    const nextPages = state.pages.map((p) => {
      if (p.id !== homePage.id) return p;
      return {
        ...p,
        sections: p.sections.map((s) =>
          s.type === 'hero'
            ? {
                ...s,
                content: {
                  ...s.content,
                  [aiLang]: {
                    ...s.content[aiLang],
                    subtitle: aiDraft.slice(0, 260),
                  },
                },
              }
            : s
        ),
      };
    });
    const next = await cmsApi.savePages(nextPages);
    onUpdate(next);
    notify(`Applied AI draft to Hero Subtitle (${aiLang.toUpperCase()})`);
  };

  return (
    <div className="space-y-4 max-w-4xl">
      <div>
        <h2 className="text-xl font-semibold text-white flex items-center gap-2">
          <Bot className="w-5 h-5 text-[#cf8047]" />
          <span>AI Content & SEO Assistant</span>
        </h2>
        <p className="text-xs text-white/60 mt-0.5">
          Generates draft copy, multilingual adaptations, SEO metadata, FAQs, and accessibility audits. Nothing publishes automatically without your approval.
        </p>
      </div>

      <div className="admin-obsidian-card rounded-2xl p-5 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <label className="text-xs text-white/70">
            Assistant Task
            <select
              value={aiTask}
              onChange={(e) => setAiTask(e.target.value as typeof aiTask)}
              className="mt-1 w-full min-h-[2.75rem] rounded-xl bg-[#0a0a0a] border border-white/15 px-3 text-xs text-white"
            >
              <option value="write_content">Write Website Content</option>
              <option value="improve_content">Improve Existing Text</option>
              <option value="seo_meta">Generate SEO Meta Tags</option>
              <option value="category_desc">Generate Category Description</option>
              <option value="generate_faqs">Generate AEO FAQs</option>
              <option value="layout_improvements">Suggest Layout & Glow Refinements</option>
              <option value="image_suggestions">Suggest Image Art Direction & ALT</option>
              <option value="accessibility_perf_audit">Accessibility & Mobile Performance Audit</option>
            </select>
          </label>
          <label className="text-xs text-white/70">
            Target Language
            <select
              value={aiLang}
              onChange={(e) => setAiLang(e.target.value as LangCode)}
              className="mt-1 w-full min-h-[2.75rem] rounded-xl bg-[#0a0a0a] border border-white/15 px-3 text-xs text-white"
            >
              <option value="en">English</option>
              <option value="ta">Tamil (தமிழ்)</option>
              <option value="si">Sinhala (සිංහල)</option>
            </select>
          </label>
        </div>

        <label className="block text-xs text-white/70">
          Prompt / Context
          <textarea
            rows={3}
            value={aiContext}
            onChange={(e) => setAiContext(e.target.value)}
            className="mt-1 w-full rounded-xl bg-white/5 border border-white/15 p-3 text-xs text-white"
          />
        </label>

        <button
          type="button"
          disabled={busy}
          onClick={async () => {
            setBusy(true);
            try {
              const res = await cmsApi.aiAssist({
                task: aiTask,
                language: aiLang,
                context: aiContext,
              });
              setAiDraft(res.draft);
              setAiDisclaimer(res.disclaimer);
            } catch (err) {
              notify(err instanceof Error ? err.message : 'AI generation failed');
            } finally {
              setBusy(false);
            }
          }}
          className="min-h-[2.75rem] px-5 rounded-full accent-glow-btn text-xs font-semibold inline-flex items-center gap-2"
        >
          <Sparkles className="w-4 h-4" />
          <span>{busy ? 'Generating Draft...' : 'Generate Draft'}</span>
        </button>

        {aiDraft && (
          <div className="p-4 rounded-xl bg-black/50 border border-[#cf8047]/35 space-y-3">
            <div className="text-[0.7rem] text-[#cf8047] font-medium">{aiDisclaimer}</div>
            <pre className="whitespace-pre-wrap text-xs text-white/90 font-sans leading-relaxed">
              {aiDraft}
            </pre>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={applyDraftToHeroSubtitle}
                className="px-3.5 py-2 rounded-full bg-[#cf8047] text-black text-xs font-semibold"
              >
                Approve & Apply to Hero Subtitle
              </button>
              <button
                type="button"
                onClick={async () => {
                  await navigator.clipboard.writeText(aiDraft);
                  notify('Draft copied to clipboard');
                }}
                className="px-3.5 py-2 rounded-full bg-white/10 text-white text-xs"
              >
                Copy Draft
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
