import React, { useState } from 'react';
import {
  Check,
  Copy,
  Eye,
  EyeOff,
  Plus,
  Save,
  Trash2,
} from 'lucide-react';
import type {
  AdminStatePayload,
  CmsCategory,
  CmsPage,
  DomainItem,
  EnquiryStatus,
  FormConfig,
  LangCode,
} from '../../types/cms';
import { cmsApi } from '../../services/cmsApi';

interface Props {
  tab:
    | 'categories'
    | 'content'
    | 'products'
    | 'services'
    | 'blog'
    | 'gallery'
    | 'forms'
    | 'messages';
  state: AdminStatePayload;
  onUpdate: (next: AdminStatePayload) => void;
  notify: (msg: string) => void;
}

export const AdminContentModules: React.FC<Props> = ({ tab, state, onUpdate, notify }) => {
  const [busy, setBusy] = useState(false);
  const [editLang, setEditLang] = useState<LangCode>('en');
  const [categoriesDraft, setCategoriesDraft] = useState<CmsCategory[]>(state.categories);
  const [itemsDraft, setItemsDraft] = useState<DomainItem[]>(state.domainItems);
  const [pagesDraft, setPagesDraft] = useState<CmsPage[]>(state.pages);
  const [formsDraft, setFormsDraft] = useState<FormConfig[]>(state.forms);
  const [msgFilter, setMsgFilter] = useState<'ALL' | EnquiryStatus>('ALL');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [itemScope, setItemScope] = useState<DomainItem['itemType']>(
    tab === 'products'
      ? 'product'
      : tab === 'blog'
        ? 'blog'
        : tab === 'gallery'
          ? 'gallery'
          : 'service'
  );

  const runSave = async (fn: () => Promise<AdminStatePayload>, msg: string) => {
    setBusy(true);
    try {
      const next = await fn();
      onUpdate(next);
      setCategoriesDraft(next.categories);
      setItemsDraft(next.domainItems);
      setPagesDraft(next.pages);
      setFormsDraft(next.forms);
      notify(msg);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Save failed');
    } finally {
      setBusy(false);
    }
  };

  if (tab === 'categories') {
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-semibold text-white">Category Manager (EN / TA / SI)</h2>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() =>
                setCategoriesDraft([
                  ...categoriesDraft,
                  {
                    id: `cat_${Date.now()}`,
                    parentId: null,
                    moduleScope: 'services',
                    slug: `category-${categoriesDraft.length + 1}`,
                    name: { en: 'New Category', ta: 'புதிய பிரிவு', si: 'නව කාණ්ඩය' },
                    description: { en: 'Category description', ta: 'விளக்கம்', si: 'විස්තරය' },
                    icon: 'Sparkles',
                    sortOrder: categoriesDraft.length + 1,
                    enabled: true,
                  },
                ])
              }
              className="min-h-[2.625rem] px-4 rounded-full border border-white/20 bg-white/5 text-xs font-semibold text-white inline-flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>Add Category</span>
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => runSave(() => cmsApi.saveCategories(categoriesDraft), 'Categories saved')}
              className="min-h-[2.625rem] px-5 rounded-full accent-glow-btn text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <Save className="w-4 h-4" />
              <span>Save Categories</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {categoriesDraft.map((cat, idx) => (
            <div key={cat.id} className="admin-obsidian-card rounded-2xl p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <input
                  type="text"
                  value={cat.slug}
                  onChange={(e) =>
                    setCategoriesDraft(
                      categoriesDraft.map((c, i) => (i === idx ? { ...c, slug: e.target.value } : c))
                    )
                  }
                  className="min-h-[2.25rem] rounded-lg bg-white/5 border border-white/15 px-2.5 text-xs text-[#cf8047] font-mono"
                />
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      setCategoriesDraft(
                        categoriesDraft.map((c, i) =>
                          i === idx ? { ...c, enabled: !c.enabled } : c
                        )
                      )
                    }
                    className={`px-2.5 py-1 rounded-lg text-xs border ${
                      cat.enabled
                        ? 'border-[#cf8047] bg-[#cf8047]/20 text-[#f6c9a5]'
                        : 'border-white/15 bg-white/5 text-white/50'
                    }`}
                  >
                    {cat.enabled ? 'Enabled' : 'Hidden'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setCategoriesDraft(categoriesDraft.filter((_, i) => i !== idx))}
                    className="w-8 h-8 grid place-items-center rounded-lg bg-red-500/10 text-red-300"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
              {(['en', 'ta', 'si'] as const).map((l) => (
                <div key={l} className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={cat.name[l]}
                    onChange={(e) =>
                      setCategoriesDraft(
                        categoriesDraft.map((c, i) =>
                          i === idx ? { ...c, name: { ...c.name, [l]: e.target.value } } : c
                        )
                      )
                    }
                    placeholder={`Name (${l.toUpperCase()})`}
                    className="min-h-[2.375rem] rounded-lg bg-white/5 border border-white/15 px-3 text-xs text-white"
                  />
                  <input
                    type="text"
                    value={cat.description[l]}
                    onChange={(e) =>
                      setCategoriesDraft(
                        categoriesDraft.map((c, i) =>
                          i === idx
                            ? { ...c, description: { ...c.description, [l]: e.target.value } }
                            : c
                        )
                      )
                    }
                    placeholder={`Description (${l.toUpperCase()})`}
                    className="min-h-[2.375rem] rounded-lg bg-white/5 border border-white/15 px-3 text-xs text-white"
                  />
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (tab === 'content') {
    const homePage = pagesDraft.find((p) => p.slug === '/') || pagesDraft[0];
    const sections = homePage?.sections || [];
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold text-white">Multilingual Content Manager</h2>
            <p className="text-xs text-white/60">
              Edit English, Tamil & Sinhala section copy independently without overwriting other languages.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <div className="inline-flex rounded-xl bg-white/5 border border-white/10 p-1">
              {(['en', 'ta', 'si'] as LangCode[]).map((l) => (
                <button
                  key={l}
                  type="button"
                  onClick={() => setEditLang(l)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold uppercase ${
                    editLang === l ? 'bg-[#cf8047] text-black' : 'text-white/70'
                  }`}
                >
                  {l}
                </button>
              ))}
            </div>
            <button
              type="button"
              disabled={busy}
              onClick={() => runSave(() => cmsApi.savePages(pagesDraft), 'Trilingual section content saved')}
              className="min-h-[2.625rem] px-5 rounded-full accent-glow-btn text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <Save className="w-4 h-4" />
              <span>Save Copy</span>
            </button>
          </div>
        </div>

        <div className="space-y-4">
          {sections.map((sec) => {
            const langObj = (sec.content[editLang] || {}) as Record<string, string>;
            return (
              <div key={sec.id} className="admin-obsidian-card rounded-2xl p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-white">{sec.label}</span>
                  <span className="text-xs text-[#cf8047] uppercase">{editLang}</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {Object.entries(langObj).map(([k, v]) => (
                    <label key={k} className="text-xs text-white/65">
                      <span className="capitalize">{k}</span>
                      {String(v).length > 75 ? (
                        <textarea
                          rows={2}
                          value={String(v)}
                          onChange={(e) => {
                            setPagesDraft(
                              pagesDraft.map((p) =>
                                p.id !== homePage.id
                                  ? p
                                  : {
                                      ...p,
                                      sections: p.sections.map((s) =>
                                        s.id !== sec.id
                                          ? s
                                          : {
                                              ...s,
                                              content: {
                                                ...s.content,
                                                [editLang]: {
                                                  ...s.content[editLang],
                                                  [k]: e.target.value,
                                                },
                                              },
                                            }
                                      ),
                                    }
                              )
                            );
                          }}
                          className="mt-1 w-full rounded-xl bg-white/5 border border-white/15 p-2.5 text-xs text-white"
                        />
                      ) : (
                        <input
                          type="text"
                          value={String(v)}
                          onChange={(e) => {
                            setPagesDraft(
                              pagesDraft.map((p) =>
                                p.id !== homePage.id
                                  ? p
                                  : {
                                      ...p,
                                      sections: p.sections.map((s) =>
                                        s.id !== sec.id
                                          ? s
                                          : {
                                              ...s,
                                              content: {
                                                ...s.content,
                                                [editLang]: {
                                                  ...s.content[editLang],
                                                  [k]: e.target.value,
                                                },
                                              },
                                            }
                                      ),
                                    }
                              )
                            );
                          }}
                          className="mt-1 w-full min-h-[2.375rem] rounded-xl bg-white/5 border border-white/15 px-3 text-xs text-white"
                        />
                      )}
                    </label>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  if (tab === 'forms') {
    const form = formsDraft[0];
    const allFields = [
      'name',
      'phone',
      'email',
      'preferredLanguage',
      'serviceCategory',
      'businessName',
      'budgetRange',
      'targetDate',
      'referenceLink',
      'brief',
    ];
    return (
      <div className="space-y-4 max-w-3xl">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-semibold text-white">Form Manager</h2>
          <button
            type="button"
            disabled={busy}
            onClick={() => runSave(() => cmsApi.saveForms(formsDraft), 'Form configuration saved')}
            className="min-h-[2.625rem] px-5 rounded-full accent-glow-btn text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <Save className="w-4 h-4" />
            <span>Save Form</span>
          </button>
        </div>

        {form && (
          <div className="admin-obsidian-card rounded-2xl p-5 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {(['en', 'ta', 'si'] as const).map((l) => (
                <label key={l} className="text-xs text-white/70">
                  Modal Heading ({l.toUpperCase()})
                  <input
                    type="text"
                    value={form.title[l]}
                    onChange={(e) =>
                      setFormsDraft([
                        { ...form, title: { ...form.title, [l]: e.target.value } },
                      ])
                    }
                    className="mt-1 w-full min-h-[2.5rem] rounded-xl bg-white/5 border border-white/15 px-3 text-xs text-white"
                  />
                </label>
              ))}
            </div>
            <div>
              <div className="text-xs font-semibold text-white/70 mb-2">Active Quotation Fields</div>
              <div className="flex flex-wrap gap-2">
                {allFields.map((f) => {
                  const active = form.enabledFields.includes(f);
                  return (
                    <button
                      key={f}
                      type="button"
                      onClick={() => {
                        const nextFields = active
                          ? form.enabledFields.filter((x) => x !== f)
                          : [...form.enabledFields, f];
                        setFormsDraft([{ ...form, enabledFields: nextFields }]);
                      }}
                      className={`px-3 py-1.5 rounded-lg text-xs border ${
                        active
                          ? 'border-[#cf8047] bg-[#cf8047]/20 text-[#f6c9a5]'
                          : 'border-white/15 bg-white/5 text-white/55'
                      }`}
                    >
                      {f}
                    </button>
                  );
                })}
              </div>
            </div>
            <label className="block text-xs text-white/70">
              Consent Notice (EN)
              <input
                type="text"
                value={form.consentText.en}
                onChange={(e) =>
                  setFormsDraft([
                    { ...form, consentText: { ...form.consentText, en: e.target.value } },
                  ])
                }
                className="mt-1 w-full min-h-[2.5rem] rounded-xl bg-white/5 border border-white/15 px-3 text-xs text-white"
              />
            </label>
            <label className="block text-xs text-white/70">
              Non-Confirmation Disclaimer (EN)
              <textarea
                rows={2}
                value={form.disclaimerText.en}
                onChange={(e) =>
                  setFormsDraft([
                    { ...form, disclaimerText: { ...form.disclaimerText, en: e.target.value } },
                  ])
                }
                className="mt-1 w-full rounded-xl bg-white/5 border border-white/15 p-3 text-xs text-white"
              />
            </label>
          </div>
        )}
      </div>
    );
  }

  if (tab === 'messages') {
    const filtered =
      msgFilter === 'ALL' ? state.messages : state.messages.filter((m) => m.status === msgFilter);

    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold text-white">Customer Messages & Enquiries</h2>
            <p className="text-xs text-white/60">
              All quotation submissions stored persistently on the server.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {(['ALL', 'New', 'Reviewed', 'Quoted', 'Archived'] as const).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setMsgFilter(s)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium ${
                  msgFilter === s
                    ? 'bg-[#cf8047] text-black font-semibold'
                    : 'bg-white/5 text-white/70 hover:bg-white/10'
                }`}
              >
                {s}
              </button>
            ))}
            {state.messages.length > 0 && (
              <button
                type="button"
                onClick={async () => {
                  const next = await cmsApi.clearMessages();
                  onUpdate(next);
                  notify('Enquiry inbox cleared');
                }}
                className="px-3 py-1.5 rounded-full border border-red-400/40 bg-red-500/10 text-xs text-red-300"
              >
                Clear All
              </button>
            )}
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="admin-obsidian-card rounded-2xl p-10 text-center text-sm text-white/55">
            No customer messages matching this filter.
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((item) => (
              <div key={item.id} className="admin-obsidian-card rounded-2xl p-4 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="font-semibold text-sm text-white">{item.name}</span>
                    <span className="text-white/40 mx-1.5">·</span>
                    <span className="text-xs text-[#cf8047]">{item.serviceCategory}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-white/50 tabular-nums">
                      {new Date(item.createdAt).toLocaleString()}
                    </span>
                    <select
                      value={item.status}
                      onChange={async (e) => {
                        const next = await cmsApi.updateMessageStatus(item.id, e.target.value);
                        onUpdate(next);
                        notify('Status updated');
                      }}
                      className="px-2.5 py-1 rounded-full bg-[#0a0a0a] border border-[#cf8047]/45 text-xs text-[#f6c9a5]"
                    >
                      <option value="New">New</option>
                      <option value="Reviewed">Reviewed</option>
                      <option value="Quoted">Quoted</option>
                      <option value="Archived">Archived</option>
                    </select>
                  </div>
                </div>
                <div className="text-xs text-white/65">
                  {item.phone}
                  {item.email ? ` · ${item.email}` : ''}
                  {' · '}
                  {item.preferredLanguage}
                  {' · '}
                  {item.budgetRange}
                  {item.businessName ? ` · ${item.businessName}` : ''}
                </div>
                <p className="text-sm text-white/85 leading-relaxed">{item.brief}</p>
                <div className="flex flex-wrap gap-2 pt-1">
                  <button
                    type="button"
                    onClick={async () => {
                      await navigator.clipboard.writeText(item.summaryText);
                      setCopiedId(item.id);
                      setTimeout(() => setCopiedId(null), 1600);
                    }}
                    className="px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/15 text-xs text-white inline-flex items-center gap-1.5"
                  >
                    {copiedId === item.id ? <Check className="w-3.5 h-3.5 text-[#cf8047]" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedId === item.id ? 'Copied' : 'Copy Summary'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      const next = await cmsApi.deleteMessage(item.id);
                      onUpdate(next);
                      notify('Message deleted');
                    }}
                    className="px-3 py-1.5 rounded-full bg-red-500/10 text-red-300 text-xs inline-flex items-center gap-1.5"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  // Domain Items (Services, Products, Blog, Gallery, Portfolio, Pricing, QR, Rooms, Menu, Courses, Tours, Booking)
  const activeScope: DomainItem['itemType'] =
    tab === 'products'
      ? itemScope === 'service'
        ? 'product'
        : itemScope
      : tab === 'blog'
        ? 'blog'
        : tab === 'gallery'
          ? 'gallery'
          : itemScope;

  const filteredItems = itemsDraft.filter((i) => i.itemType === activeScope);

  const scopeChoices: Array<{ id: DomainItem['itemType']; label: string }> =
    tab === 'services'
      ? [
          { id: 'service', label: '6 Services' },
          { id: 'pricing', label: 'LKR Pricing' },
          { id: 'portfolio', label: 'Portfolio' },
          { id: 'qr', label: 'QR Register' },
        ]
      : tab === 'products'
        ? [
            { id: 'product', label: 'Products' },
            { id: 'room', label: 'Hotel Rooms' },
            { id: 'menu_item', label: 'Restaurant Menu' },
            { id: 'course', label: 'Courses' },
            { id: 'tour', label: 'Tour Packages' },
            { id: 'booking_slot', label: 'Booking Slots' },
          ]
        : [{ id: activeScope, label: activeScope.toUpperCase() }];

  const addDomainItem = () => {
    const id = `${activeScope}_${Date.now()}`;
    const nextItem: DomainItem = {
      id,
      itemType: activeScope,
      categoryId: state.categories[0]?.id,
      title: { en: `New ${activeScope}`, ta: 'புதிய உருப்படி', si: 'නව අයිතමය' },
      subtitle: { en: 'Subtitle', ta: 'துணை தலைப்பு', si: 'උප සිරස්තලය' },
      description: { en: 'Description', ta: 'விளக்கம்', si: 'විස්තරය' },
      priceLkr: activeScope === 'pricing' || activeScope === 'product' ? 'LKR 10,000+' : '',
      badge: 'New',
      url: '',
      consentVerified: true,
      visible: true,
      sortOrder: filteredItems.length + 1,
      meta: {},
    };
    setItemsDraft([...itemsDraft, nextItem]);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold text-white capitalize">{tab} & Catalog Manager</h2>
          <p className="text-xs text-white/60">Manage items, LKR prices, visibility, consent verification, and media links.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={addDomainItem}
            className="min-h-[2.625rem] px-4 rounded-full border border-white/20 bg-white/5 text-xs font-semibold text-white inline-flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Add Item</span>
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => runSave(() => cmsApi.saveDomainItems(itemsDraft), 'Catalog items saved')}
            className="min-h-[2.625rem] px-5 rounded-full accent-glow-btn text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <Save className="w-4 h-4" />
            <span>Save Changes</span>
          </button>
        </div>
      </div>

      {scopeChoices.length > 1 && (
        <div className="flex flex-wrap gap-2">
          {scopeChoices.map((sc) => (
            <button
              key={sc.id}
              type="button"
              onClick={() => setItemScope(sc.id)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold ${
                activeScope === sc.id
                  ? 'bg-[#cf8047] text-black'
                  : 'bg-white/5 text-white/70 hover:bg-white/10'
              }`}
            >
              {sc.label}
            </button>
          ))}
        </div>
      )}

      {filteredItems.length === 0 ? (
        <div className="admin-obsidian-card rounded-2xl p-8 text-center text-sm text-white/55">
          No items in {activeScope}. Click “Add Item” above to create one.
        </div>
      ) : (
        <div className="space-y-3">
          {filteredItems.map((item) => (
            <div key={item.id} className="admin-obsidian-card rounded-2xl p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-white">{item.title.en}</span>
                  {item.priceLkr && (
                    <span className="text-xs font-bold text-[#cf8047] tabular-nums">
                      {item.priceLkr}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      setItemsDraft(
                        itemsDraft.map((d) =>
                          d.id === item.id ? { ...d, visible: !d.visible } : d
                        )
                      )
                    }
                    className={`w-8 h-8 grid place-items-center rounded-lg ${
                      item.visible
                        ? 'bg-[#cf8047]/20 text-[#cf8047]'
                        : 'bg-white/5 text-white/40'
                    }`}
                  >
                    {item.visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => setItemsDraft(itemsDraft.filter((d) => d.id !== item.id))}
                    className="w-8 h-8 grid place-items-center rounded-lg bg-red-500/10 text-red-300"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {(['en', 'ta', 'si'] as const).map((l) => (
                  <input
                    key={l}
                    type="text"
                    value={item.title[l]}
                    onChange={(e) =>
                      setItemsDraft(
                        itemsDraft.map((d) =>
                          d.id === item.id
                            ? { ...d, title: { ...d.title, [l]: e.target.value } }
                            : d
                        )
                      )
                    }
                    placeholder={`Title (${l.toUpperCase()})`}
                    className="min-h-[2.375rem] rounded-xl bg-white/5 border border-white/15 px-3 text-xs text-white"
                  />
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <input
                  type="text"
                  value={item.priceLkr || ''}
                  onChange={(e) =>
                    setItemsDraft(
                      itemsDraft.map((d) =>
                        d.id === item.id ? { ...d, priceLkr: e.target.value } : d
                      )
                    )
                  }
                  placeholder="Price (e.g. LKR 15,000+)"
                  className="min-h-[2.375rem] rounded-xl bg-white/5 border border-white/15 px-3 text-xs text-white"
                />
                <input
                  type="text"
                  value={item.url || ''}
                  onChange={(e) =>
                    setItemsDraft(
                      itemsDraft.map((d) =>
                        d.id === item.id ? { ...d, url: e.target.value } : d
                      )
                    )
                  }
                  placeholder="Destination URL (https://...)"
                  className="min-h-[2.375rem] rounded-xl bg-white/5 border border-white/15 px-3 text-xs text-white"
                />
                <select
                  value={item.mediaId || ''}
                  onChange={(e) =>
                    setItemsDraft(
                      itemsDraft.map((d) =>
                        d.id === item.id ? { ...d, mediaId: e.target.value } : d
                      )
                    )
                  }
                  className="min-h-[2.375rem] rounded-xl bg-[#0a0a0a] border border-white/15 px-3 text-xs text-white"
                >
                  <option value="">Attach Media (Optional)</option>
                  {state.media.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.title}
                    </option>
                  ))}
                </select>
              </div>
              <textarea
                rows={2}
                value={item.description.en}
                onChange={(e) =>
                  setItemsDraft(
                    itemsDraft.map((d) =>
                      d.id === item.id
                        ? { ...d, description: { ...d.description, en: e.target.value } }
                        : d
                    )
                  )
                }
                placeholder="Description (EN)"
                className="w-full rounded-xl bg-white/5 border border-white/15 p-2.5 text-xs text-white"
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
