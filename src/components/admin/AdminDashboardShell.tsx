import React, { useEffect, useState } from 'react';
import {
  Activity,
  Archive,
  BarChart3,
  Bot,
  Briefcase,
  FileText,
  Film,
  FolderTree,
  Globe,
  History,
  Image as ImageIcon,
  Layers,
  LayoutDashboard,
  LayoutTemplate,
  LogOut,
  Mail,
  Menu,
  Package,
  Paintbrush,
  Palette,
  Redo2,
  Search,
  Settings,
  Shield,
  Sparkles,
  Tag,
  Undo2,
  Users,
  X,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import type { AdminStatePayload, PublicSitePayload } from '../../types/cms';
import { cmsApi } from '../../services/cmsApi';
import { AacStarIcon } from '../Icons';
import { AdminVisualEditor } from './AdminVisualEditor';
import { AdminMediaManagers } from './AdminMediaManagers';
import { AdminContentModules } from './AdminContentModules';
import { AdminDiscoveryAi } from './AdminDiscoveryAi';
import { AdminGovernance } from './AdminGovernance';

export type AdminModuleTab =
  | 'overview'
  | 'status'
  | 'editor'
  | 'pages'
  | 'design'
  | 'theme'
  | 'backgrounds'
  | 'images'
  | 'videos'
  | 'logo'
  | 'categories'
  | 'content'
  | 'products'
  | 'services'
  | 'blog'
  | 'gallery'
  | 'forms'
  | 'messages'
  | 'seo'
  | 'aeo'
  | 'geo'
  | 'analytics'
  | 'ai'
  | 'security'
  | 'users'
  | 'backups'
  | 'versions'
  | 'settings';

const NAV_GROUPS: Array<{
  title: string;
  items: Array<{ id: AdminModuleTab; label: string; icon: React.ComponentType<{ className?: string }> }>;
}> = [
  {
    title: 'Core',
    items: [
      { id: 'overview', label: 'Overview', icon: LayoutDashboard },
      { id: 'status', label: 'Website Status', icon: Activity },
    ],
  },
  {
    title: 'Visual & Media',
    items: [
      { id: 'editor', label: 'Website Editor', icon: LayoutTemplate },
      { id: 'pages', label: 'Page Manager', icon: FileText },
      { id: 'design', label: 'Design Manager', icon: Paintbrush },
      { id: 'theme', label: 'Theme Manager', icon: Palette },
      { id: 'backgrounds', label: 'Background Manager', icon: Layers },
      { id: 'images', label: 'Image Manager', icon: ImageIcon },
      { id: 'videos', label: 'Video Manager', icon: Film },
      { id: 'logo', label: 'Logo Manager', icon: Sparkles },
    ],
  },
  {
    title: 'Content & Commerce',
    items: [
      { id: 'categories', label: 'Category Manager', icon: FolderTree },
      { id: 'content', label: 'Content Manager', icon: Tag },
      { id: 'products', label: 'Product Manager', icon: Package },
      { id: 'services', label: 'Services Manager', icon: Briefcase },
      { id: 'blog', label: 'Blog Manager', icon: FileText },
      { id: 'gallery', label: 'Gallery Manager', icon: ImageIcon },
      { id: 'forms', label: 'Form Manager', icon: FileText },
      { id: 'messages', label: 'Customer Messages', icon: Mail },
    ],
  },
  {
    title: 'Growth & AI',
    items: [
      { id: 'seo', label: 'SEO Manager', icon: Search },
      { id: 'aeo', label: 'AEO Manager', icon: Globe },
      { id: 'geo', label: 'GEO Manager', icon: Globe },
      { id: 'analytics', label: 'Analytics', icon: BarChart3 },
      { id: 'ai', label: 'AI Assistant', icon: Bot },
    ],
  },
  {
    title: 'Governance',
    items: [
      { id: 'security', label: 'Security Centre', icon: Shield },
      { id: 'users', label: 'User Management', icon: Users },
      { id: 'backups', label: 'Backup & Restore', icon: Archive },
      { id: 'versions', label: 'Version History', icon: History },
      { id: 'settings', label: 'System Settings', icon: Settings },
    ],
  },
];

interface AdminDashboardShellProps {
  open: boolean;
  onClose: () => void;
  onSignOut: () => void;
  onSiteSynced: (publicSite: PublicSitePayload) => void;
}

export const AdminDashboardShell: React.FC<AdminDashboardShellProps> = ({
  open,
  onClose,
  onSignOut,
  onSiteSynced,
}) => {
  const [activeTab, setActiveTab] = useState<AdminModuleTab>('overview');
  const [adminState, setAdminState] = useState<AdminStatePayload | null>(null);
  const [loading, setLoading] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const notify = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 2800);
  };

  useEffect(() => {
    if (!open) return;
    let active = true;
    setLoading(true);
    cmsApi
      .getAdminState()
      .then((res) => {
        if (active) setAdminState(res);
      })
      .catch((err) => {
        if (active) notify(err instanceof Error ? err.message : 'Session expired');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [open]);

  const handleStateUpdate = (next: AdminStatePayload) => {
    setAdminState(next);
    onSiteSynced({
      site: next.site,
      theme: next.theme,
      logo: next.logo,
      backgrounds: next.backgrounds,
      media: next.media,
      pages: next.pages.filter((p) => !p.deletedAt && p.status === 'published'),
      categories: next.categories.filter((c) => c.enabled),
      domainItems: next.domainItems.filter((d) => d.visible),
      forms: next.forms,
      seoAeoGeo: next.seoAeoGeo,
    });
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[135] bg-[#070707] text-white flex flex-col overflow-hidden"
          role="dialog"
          aria-modal="true"
          aria-label="AAC Royal Art Creation Master Admin Dashboard"
        >
          {/* Top Bar */}
          <header className="h-16 px-4 sm:px-6 border-b border-[#cf8047]/25 bg-[#0a0a0a] flex items-center justify-between gap-3 shrink-0">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setDrawerOpen(!drawerOpen)}
                className="lg:hidden w-10 h-10 grid place-items-center rounded-xl bg-white/5 border border-white/10"
                aria-label="Toggle admin navigation"
              >
                <Menu className="w-4 h-4" />
              </button>
              <div className="w-9 h-9 grid place-items-center rounded-xl bg-[#cf8047]/15 border border-[#cf8047]/40 text-[#cf8047] shrink-0 glow-gold">
                <AacStarIcon className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="text-sm font-semibold text-white truncate">AAC Royal CMS</div>
                <div className="text-[0.68rem] text-[#cf8047] uppercase tracking-wider truncate">
                  28-Module Master Control
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={async () => {
                  try {
                    const next = await cmsApi.undoVersion();
                    handleStateUpdate(next);
                    notify('Undid last change');
                  } catch {
                    notify('Nothing to undo');
                  }
                }}
                className="hidden sm:inline-flex items-center gap-1.5 min-h-[2.375rem] px-3 rounded-xl bg-white/5 hover:bg-white/10 text-xs text-white/80"
                title="Undo"
              >
                <Undo2 className="w-3.5 h-3.5" />
                <span>Undo</span>
              </button>
              <button
                type="button"
                onClick={async () => {
                  try {
                    const next = await cmsApi.redoVersion();
                    handleStateUpdate(next);
                    notify('Redid change');
                  } catch {
                    notify('Nothing to redo');
                  }
                }}
                className="hidden sm:inline-flex items-center gap-1.5 min-h-[2.375rem] px-3 rounded-xl bg-white/5 hover:bg-white/10 text-xs text-white/80"
                title="Redo"
              >
                <Redo2 className="w-3.5 h-3.5" />
                <span>Redo</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                className="min-h-[2.375rem] px-3.5 rounded-full border border-[#cf8047]/40 bg-[#cf8047]/10 hover:bg-[#cf8047]/20 text-xs font-semibold text-[#f6c9a5] inline-flex items-center gap-1.5"
              >
                <Globe className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">View Site</span>
              </button>
              <button
                type="button"
                onClick={onSignOut}
                className="min-h-[2.375rem] px-3.5 rounded-full bg-white/5 hover:bg-red-500/20 border border-white/15 text-xs text-white/80 inline-flex items-center gap-1.5"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Sign Out</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                className="w-9 h-9 grid place-items-center rounded-full bg-white/10 hover:bg-white/20"
                aria-label="Close admin panel"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </header>

          {/* Main Workspace */}
          <div className="flex-1 flex min-h-0 relative">
            {/* Sidebar Navigation */}
            <aside
              className={`${
                drawerOpen ? 'fixed inset-y-16 left-0 z-40 w-64 shadow-2xl' : 'hidden'
              } lg:static lg:block w-64 bg-[#0a0a0a] border-r border-white/10 overflow-y-auto p-3.5 space-y-5 shrink-0`}
            >
              {NAV_GROUPS.map((group) => (
                <div key={group.title}>
                  <div className="px-2.5 mb-1.5 text-[0.65rem] font-semibold uppercase tracking-widest text-[#cf8047]/80">
                    {group.title}
                  </div>
                  <div className="space-y-0.5">
                    {group.items.map((item) => {
                      const Icon = item.icon;
                      const active = activeTab === item.id;
                      const msgBadge =
                        item.id === 'messages' && adminState
                          ? adminState.messages.filter((m) => m.status === 'New').length
                          : 0;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            setActiveTab(item.id);
                            setDrawerOpen(false);
                          }}
                          className={`w-full min-h-[2.5rem] px-3 rounded-xl text-xs font-medium flex items-center justify-between gap-2 transition-all ${
                            active
                              ? 'bg-gradient-to-r from-[#cf8047] to-[#97501f] text-white shadow-md'
                              : 'text-white/70 hover:bg-white/5 hover:text-white'
                          }`}
                        >
                          <span className="flex items-center gap-2.5 truncate">
                            <Icon className="w-4 h-4 shrink-0" />
                            <span className="truncate">{item.label}</span>
                          </span>
                          {msgBadge > 0 && (
                            <span className="px-1.5 py-0.5 rounded-full bg-black/40 text-[0.65rem] font-bold tabular-nums">
                              {msgBadge}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </aside>

            {/* Module Viewport */}
            <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 bg-[#070707]">
              {loading && !adminState ? (
                <div className="h-64 grid place-items-center text-sm text-white/60">
                  Loading Master CMS Workspace...
                </div>
              ) : adminState ? (
                <>
                  {(activeTab === 'overview' ||
                    activeTab === 'status' ||
                    activeTab === 'editor' ||
                    activeTab === 'pages' ||
                    activeTab === 'design' ||
                    activeTab === 'theme' ||
                    activeTab === 'backgrounds') && (
                    <AdminVisualEditor
                      tab={activeTab}
                      state={adminState}
                      onUpdate={handleStateUpdate}
                      onNavigate={(t) => setActiveTab(t as AdminModuleTab)}
                      notify={notify}
                    />
                  )}

                  {(activeTab === 'images' || activeTab === 'videos' || activeTab === 'logo') && (
                    <AdminMediaManagers
                      tab={activeTab}
                      state={adminState}
                      onUpdate={handleStateUpdate}
                      notify={notify}
                    />
                  )}

                  {(activeTab === 'categories' ||
                    activeTab === 'content' ||
                    activeTab === 'products' ||
                    activeTab === 'services' ||
                    activeTab === 'blog' ||
                    activeTab === 'gallery' ||
                    activeTab === 'forms' ||
                    activeTab === 'messages') && (
                    <AdminContentModules
                      tab={activeTab}
                      state={adminState}
                      onUpdate={handleStateUpdate}
                      notify={notify}
                    />
                  )}

                  {(activeTab === 'seo' ||
                    activeTab === 'aeo' ||
                    activeTab === 'geo' ||
                    activeTab === 'analytics' ||
                    activeTab === 'ai') && (
                    <AdminDiscoveryAi
                      tab={activeTab}
                      state={adminState}
                      onUpdate={handleStateUpdate}
                      notify={notify}
                    />
                  )}

                  {(activeTab === 'security' ||
                    activeTab === 'users' ||
                    activeTab === 'backups' ||
                    activeTab === 'versions' ||
                    activeTab === 'settings') && (
                    <AdminGovernance
                      tab={activeTab}
                      state={adminState}
                      onUpdate={handleStateUpdate}
                      notify={notify}
                    />
                  )}
                </>
              ) : null}
            </main>
          </div>

          {/* Non-blocking status toast */}
          <AnimatePresence>
            {toast && (
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 16 }}
                className="fixed bottom-5 right-5 z-[160] px-4 py-2.5 rounded-full bg-[#111111] border border-[#cf8047]/60 text-xs font-medium text-[#f6c9a5] shadow-2xl"
              >
                {toast}
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
