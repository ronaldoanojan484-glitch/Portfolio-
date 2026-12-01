import React, { useState } from 'react';
import {
  Archive,
  Check,
  History,
  KeyRound,
  Plus,
  Redo2,
  RotateCcw,
  Save,
  Shield,
  Trash2,
  Undo2,
  Users,
} from 'lucide-react';
import type { AdminRole, AdminStatePayload, WebsiteArchetype } from '../../types/cms';
import { cmsApi } from '../../services/cmsApi';

interface Props {
  tab: 'security' | 'users' | 'backups' | 'versions' | 'settings';
  state: AdminStatePayload;
  onUpdate: (next: AdminStatePayload) => void;
  notify: (msg: string) => void;
}

const ARCHETYPES: Array<{ id: WebsiteArchetype; label: string; modules: string[] }> = [
  {
    id: 'aac_studio',
    label: 'AAC Royal Studio (Default)',
    modules: ['services', 'portfolio', 'wedding', 'pricing', 'qr', 'faq', 'quotation_form'],
  },
  { id: 'business', label: 'Business Website', modules: ['services', 'portfolio', 'pricing', 'faq', 'quotation_form'] },
  { id: 'hotel_bungalow', label: 'Hotel / Bungalow', modules: ['rooms', 'gallery', 'booking', 'faq', 'quotation_form'] },
  { id: 'restaurant', label: 'Restaurant & Café', modules: ['menu', 'gallery', 'booking', 'qr', 'quotation_form'] },
  { id: 'ecommerce', label: 'E-Commerce Store', modules: ['products', 'categories', 'gallery', 'faq', 'quotation_form'] },
  { id: 'portfolio', label: 'Portfolio Showcase', modules: ['portfolio', 'gallery', 'services', 'quotation_form'] },
  { id: 'wedding_website', label: 'Wedding Website', modules: ['wedding', 'gallery', 'qr', 'faq', 'quotation_form'] },
  { id: 'wedding_card', label: 'Digital Wedding Card', modules: ['wedding', 'qr', 'quotation_form'] },
  { id: 'education', label: 'Education / Tuition', modules: ['courses', 'services', 'faq', 'quotation_form'] },
  { id: 'travel_tourism', label: 'Travel & Tourism', modules: ['tours', 'gallery', 'booking', 'faq', 'quotation_form'] },
  { id: 'booking', label: 'Booking Website', modules: ['booking', 'services', 'pricing', 'quotation_form'] },
  { id: 'service_provider', label: 'Service Provider', modules: ['services', 'pricing', 'portfolio', 'faq', 'quotation_form'] },
  { id: 'blog', label: 'Editorial Blog', modules: ['blog', 'categories', 'faq', 'quotation_form'] },
  { id: 'landing_page', label: 'High-Focus Landing Page', modules: ['services', 'pricing', 'faq', 'quotation_form'] },
  { id: 'custom', label: 'Custom Modular Site', modules: ['services', 'products', 'blog', 'gallery', 'quotation_form'] },
];

const ALL_MODULES = [
  'services',
  'portfolio',
  'wedding',
  'pricing',
  'qr',
  'faq',
  'products',
  'blog',
  'gallery',
  'rooms',
  'menu',
  'courses',
  'tours',
  'booking',
  'quotation_form',
];

export const AdminGovernance: React.FC<Props> = ({ tab, state, onUpdate, notify }) => {
  const [busy, setBusy] = useState(false);

  // PIN change (optional)
  const [curPin, setCurPin] = useState('');
  const [newPin, setNewPin] = useState('');

  // Optional 2FA
  const [totpSetup, setTotpSetup] = useState<{ secret: string; otpAuthUri: string } | null>(null);
  const [totpVerifyCode, setTotpVerifyCode] = useState('');

  // Idle timeout
  const [idleMins, setIdleMins] = useState(state.security.idleTimeoutMinutes);

  // Staff User form
  const [staffEmail, setStaffEmail] = useState('');
  const [staffRole, setStaffRole] = useState<AdminRole>('editor');
  const [staffPin, setStaffPin] = useState('');

  // System settings draft
  const [siteDraft, setSiteDraft] = useState(state.site);

  if (tab === 'security') {
    return (
      <div className="space-y-5">
        <h2 className="text-xl font-semibold text-white flex items-center gap-2">
          <Shield className="w-5 h-5 text-[#cf8047]" />
          <span>Security Centre</span>
        </h2>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Optional Change PIN */}
          <div className="admin-obsidian-card rounded-2xl p-5 space-y-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-white">
              <KeyRound className="w-4 h-4 text-[#cf8047]" />
              <span>Optional Admin PIN Update</span>
            </div>
            <p className="text-xs text-white/55">
              Update your Admin access PIN cleanly. Stored strictly as a salted cryptographic hash on the server.
            </p>
            <input
              type="password"
              value={curPin}
              onChange={(e) => setCurPin(e.target.value)}
              placeholder="Current PIN"
              autoComplete="off"
              className="w-full min-h-[2.625rem] rounded-xl bg-white/5 border border-white/15 px-3 text-xs text-white"
            />
            <input
              type="password"
              value={newPin}
              onChange={(e) => setNewPin(e.target.value)}
              placeholder="New PIN (4–64 chars)"
              autoComplete="new-password"
              className="w-full min-h-[2.625rem] rounded-xl bg-white/5 border border-white/15 px-3 text-xs text-white"
            />
            <button
              type="button"
              disabled={busy || !curPin || newPin.length < 4}
              onClick={async () => {
                setBusy(true);
                try {
                  const next = await cmsApi.changePin(curPin, newPin);
                  onUpdate(next);
                  setCurPin('');
                  setNewPin('');
                  notify('Admin PIN updated securely');
                } catch (err) {
                  notify(err instanceof Error ? err.message : 'PIN change failed');
                } finally {
                  setBusy(false);
                }
              }}
              className="min-h-[2.625rem] px-4 rounded-full accent-glow-btn text-xs font-semibold disabled:opacity-50"
            >
              Update PIN
            </button>
          </div>

          {/* Optional 2FA & Session Timeout */}
          <div className="admin-obsidian-card rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm font-semibold text-white">Two-Factor Authenticator (Optional)</div>
                <div className="text-xs text-white/55">
                  Status: {state.security.twoFactorEnabled ? 'Enabled' : 'Disabled (PIN-only)'}
                </div>
              </div>
              {state.security.twoFactorEnabled ? (
                <button
                  type="button"
                  onClick={async () => {
                    const next = await cmsApi.toggle2fa(false);
                    onUpdate(next);
                    notify('2FA disabled (returned to PIN-only login)');
                  }}
                  className="px-3 py-1.5 rounded-full bg-red-500/15 border border-red-400/40 text-xs text-red-300"
                >
                  Disable 2FA
                </button>
              ) : (
                <button
                  type="button"
                  onClick={async () => {
                    const res = await cmsApi.setup2fa();
                    setTotpSetup(res);
                  }}
                  className="px-3 py-1.5 rounded-full bg-[#cf8047]/20 border border-[#cf8047]/45 text-xs text-[#f6c9a5]"
                >
                  Configure 2FA
                </button>
              )}
            </div>

            {totpSetup && !state.security.twoFactorEnabled && (
              <div className="p-3 rounded-xl bg-black/50 border border-[#cf8047]/30 space-y-2 text-xs">
                <div className="text-white/75">Add this secret key to Google Authenticator or Authy:</div>
                <div className="font-mono text-[#cf8047] break-all select-all">{totpSetup.secret}</div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={totpVerifyCode}
                    onChange={(e) => setTotpVerifyCode(e.target.value)}
                    placeholder="6-digit code"
                    className="flex-1 min-h-[2.375rem] rounded-lg bg-white/5 border border-white/15 px-3 text-white"
                  />
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        const next = await cmsApi.toggle2fa(true, totpVerifyCode);
                        onUpdate(next);
                        setTotpSetup(null);
                        setTotpVerifyCode('');
                        notify('2FA enabled');
                      } catch (err) {
                        notify(err instanceof Error ? err.message : 'Invalid 2FA code');
                      }
                    }}
                    className="px-3 rounded-lg bg-[#cf8047] text-black font-semibold"
                  >
                    Verify
                  </button>
                </div>
              </div>
            )}

            <div className="pt-2 border-t border-white/10 flex items-center justify-between gap-3">
              <label className="text-xs text-white/70">
                Session Idle Timeout (mins)
                <input
                  type="number"
                  min={5}
                  max={240}
                  value={idleMins}
                  onChange={(e) => setIdleMins(Number(e.target.value))}
                  className="ml-2 w-20 min-h-[2.25rem] rounded-lg bg-white/5 border border-white/15 px-2 text-white tabular-nums"
                />
              </label>
              <button
                type="button"
                onClick={async () => {
                  const next = await cmsApi.updateSecuritySettings(idleMins);
                  onUpdate(next);
                  notify('Idle timeout updated');
                }}
                className="px-3.5 py-1.5 rounded-full bg-white/10 hover:bg-white/15 text-xs text-white"
              >
                Save Timeout
              </button>
            </div>
          </div>
        </div>

        {/* Active Sessions & Login History */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="admin-obsidian-card rounded-2xl p-5 space-y-3">
            <h3 className="text-sm font-semibold text-white">Active Admin Sessions</h3>
            <div className="space-y-2 max-h-60 overflow-y-auto">
              {state.security.activeSessions.map((s) => (
                <div
                  key={s.id}
                  className="p-3 rounded-xl bg-white/5 border border-white/10 flex items-center justify-between gap-2 text-xs"
                >
                  <div className="min-w-0">
                    <div className="text-white font-medium truncate">
                      {s.ipMask} {s.current && <span className="text-[#cf8047]">(Current)</span>}
                    </div>
                    <div className="text-white/50 truncate">{s.userAgent}</div>
                  </div>
                  {!s.current && (
                    <button
                      type="button"
                      onClick={async () => {
                        const next = await cmsApi.revokeSession(s.id);
                        onUpdate(next);
                        notify('Session revoked');
                      }}
                      className="px-2.5 py-1 rounded-lg bg-red-500/15 text-red-300 shrink-0"
                    >
                      Revoke
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="admin-obsidian-card rounded-2xl p-5 space-y-3">
            <h3 className="text-sm font-semibold text-white">Login Attempt Audit</h3>
            <div className="space-y-2 max-h-60 overflow-y-auto text-xs">
              {state.security.loginHistory.map((l) => (
                <div
                  key={l.id}
                  className="flex items-center justify-between py-1.5 border-b border-white/10"
                >
                  <div>
                    <span className={l.success ? 'text-emerald-400 font-semibold' : 'text-red-300 font-semibold'}>
                      {l.success ? 'SUCCESS' : 'BLOCKED'}
                    </span>
                    <span className="text-white/55 ml-2">{l.reason}</span>
                  </div>
                  <div className="text-white/45 tabular-nums">{l.ipMask}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (tab === 'users') {
    return (
      <div className="space-y-5 max-w-4xl">
        <h2 className="text-xl font-semibold text-white flex items-center gap-2">
          <Users className="w-5 h-5 text-[#cf8047]" />
          <span>User Management & Role Permissions (RBAC)</span>
        </h2>

        <div className="admin-obsidian-card rounded-2xl p-5 grid grid-cols-1 sm:grid-cols-4 gap-3">
          <input
            type="email"
            value={staffEmail}
            onChange={(e) => setStaffEmail(e.target.value)}
            placeholder="staff@aacroyalart.com"
            className="min-h-[2.625rem] rounded-xl bg-white/5 border border-white/15 px-3 text-xs text-white"
          />
          <select
            value={staffRole}
            onChange={(e) => setStaffRole(e.target.value as AdminRole)}
            className="min-h-[2.625rem] rounded-xl bg-[#0a0a0a] border border-white/15 px-3 text-xs text-white"
          >
            <option value="editor">Editor</option>
            <option value="media_manager">Media Manager</option>
            <option value="viewer">Viewer (Read Only)</option>
            <option value="master_admin">Master Admin</option>
          </select>
          <input
            type="password"
            value={staffPin}
            onChange={(e) => setStaffPin(e.target.value)}
            placeholder="Staff PIN"
            autoComplete="new-password"
            className="min-h-[2.625rem] rounded-xl bg-white/5 border border-white/15 px-3 text-xs text-white"
          />
          <button
            type="button"
            onClick={async () => {
              try {
                const next = await cmsApi.addStaffUser(staffEmail, staffRole, staffPin);
                onUpdate(next);
                setStaffEmail('');
                setStaffPin('');
                notify('Staff account added');
              } catch (err) {
                notify(err instanceof Error ? err.message : 'Failed adding user');
              }
            }}
            className="min-h-[2.625rem] rounded-full accent-glow-btn text-xs font-semibold inline-flex items-center justify-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Add User</span>
          </button>
        </div>

        <div className="space-y-2.5">
          {state.security.staffUsers.map((u) => (
            <div
              key={u.id}
              className="admin-obsidian-card rounded-2xl p-4 flex items-center justify-between gap-3"
            >
              <div>
                <div className="text-sm font-semibold text-white">{u.email}</div>
                <div className="text-xs text-[#cf8047] uppercase">{u.role.replace('_', ' ')}</div>
              </div>
              {u.id !== 'usr_master' && (
                <button
                  type="button"
                  onClick={async () => {
                    const next = await cmsApi.deleteStaffUser(u.id);
                    onUpdate(next);
                    notify('User removed');
                  }}
                  className="px-3 py-1.5 rounded-full bg-red-500/15 text-red-300 text-xs inline-flex items-center gap-1"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Remove</span>
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (tab === 'backups') {
    return (
      <div className="space-y-5 max-w-4xl">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold text-white flex items-center gap-2">
              <Archive className="w-5 h-5 text-[#cf8047]" />
              <span>Backup & Restore Center</span>
            </h2>
            <p className="text-xs text-white/60">
              Verified SHA-256 snapshots. Restoring creates a pre-restore safety backup and protects your last valid baseline.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {(['full', 'db', 'media', 'settings'] as const).map((scope) => (
              <button
                key={scope}
                type="button"
                onClick={async () => {
                  const next = await cmsApi.createBackup(scope);
                  onUpdate(next);
                  notify(`Created ${scope.toUpperCase()} verified backup`);
                }}
                className="min-h-[2.5rem] px-3.5 rounded-full accent-glow-btn text-xs font-semibold uppercase"
              >
                + {scope} Backup
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          {state.backups.map((b) => (
            <div
              key={b.id}
              className="admin-obsidian-card rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-white uppercase">{b.scope} Snapshot</span>
                  <span className="px-2 py-0.5 rounded bg-white/10 text-[0.68rem] text-white/75 uppercase">
                    {b.type}
                  </span>
                  {b.protectedLastValid && (
                    <span className="px-2 py-0.5 rounded bg-[#cf8047]/20 text-[0.68rem] text-[#f6c9a5]">
                      Protected Baseline
                    </span>
                  )}
                </div>
                <div className="text-xs text-white/55 tabular-nums mt-1">
                  {new Date(b.createdAt).toLocaleString()} · {(b.sizeBytes / 1024).toFixed(1)} KB · Checksum:{' '}
                  <span className="font-mono">{b.checksum}</span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={async () => {
                    const next = await cmsApi.restoreBackup(b.id);
                    onUpdate(next);
                    notify('Website restored from verified snapshot');
                  }}
                  className="px-3.5 py-1.5 rounded-full bg-[#cf8047] text-black text-xs font-semibold inline-flex items-center gap-1"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Restore</span>
                </button>
                {!b.protectedLastValid && (
                  <button
                    type="button"
                    onClick={async () => {
                      const next = await cmsApi.deleteBackup(b.id);
                      onUpdate(next);
                      notify('Backup deleted');
                    }}
                    className="w-8 h-8 grid place-items-center rounded-full bg-red-500/15 text-red-300"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (tab === 'versions') {
    return (
      <div className="space-y-4 max-w-4xl">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-semibold text-white flex items-center gap-2">
            <History className="w-5 h-5 text-[#cf8047]" />
            <span>Version History & Undo / Redo</span>
          </h2>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={async () => {
                try {
                  const next = await cmsApi.undoVersion();
                  onUpdate(next);
                  notify('Reverted last change');
                } catch (err) {
                  notify(err instanceof Error ? err.message : 'Nothing to undo');
                }
              }}
              className="min-h-[2.5rem] px-4 rounded-full bg-white/10 hover:bg-white/15 text-xs text-white inline-flex items-center gap-1.5"
            >
              <Undo2 className="w-4 h-4" />
              <span>Undo</span>
            </button>
            <button
              type="button"
              onClick={async () => {
                try {
                  const next = await cmsApi.redoVersion();
                  onUpdate(next);
                  notify('Reapplied change');
                } catch (err) {
                  notify(err instanceof Error ? err.message : 'Nothing to redo');
                }
              }}
              className="min-h-[2.5rem] px-4 rounded-full bg-white/10 hover:bg-white/15 text-xs text-white inline-flex items-center gap-1.5"
            >
              <Redo2 className="w-4 h-4" />
              <span>Redo</span>
            </button>
          </div>
        </div>

        <div className="space-y-2.5">
          {state.versionHistory.length === 0 ? (
            <div className="admin-obsidian-card rounded-2xl p-8 text-center text-sm text-white/55">
              Edits made across Visual Editor, Content, Theme, and Settings appear here with instant Undo.
            </div>
          ) : (
            state.versionHistory.map((v) => (
              <div
                key={v.id}
                className="admin-obsidian-card rounded-2xl p-4 flex flex-wrap items-center justify-between gap-2"
              >
                <div>
                  <div className="text-sm font-semibold text-white">{v.summary}</div>
                  <div className="text-xs text-white/55">
                    {v.actor} · <span className="uppercase">{v.entityType}</span>
                  </div>
                </div>
                <span className="text-xs text-white/50 tabular-nums">
                  {new Date(v.timestamp).toLocaleString()}
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    );
  }

  // System Settings & 14 Website Archetypes
  return (
    <div className="space-y-5 max-w-4xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold text-white">System Settings & Website Archetype Adapters</h2>
          <p className="text-xs text-white/60">
            Switch between 14+ universal website categories or toggle individual CMS modules.
          </p>
        </div>
        <button
          type="button"
          disabled={busy}
          onClick={async () => {
            setBusy(true);
            try {
              const next = await cmsApi.updateSite(siteDraft);
              onUpdate(next);
              notify('System settings & website archetype saved');
            } finally {
              setBusy(false);
            }
          }}
          className="min-h-[2.625rem] px-5 rounded-full accent-glow-btn text-xs font-semibold inline-flex items-center gap-2"
        >
          <Save className="w-4 h-4" />
          <span>Save System Settings</span>
        </button>
      </div>

      <div className="admin-obsidian-card rounded-2xl p-5 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-white/70">
          <label>
            Website Name
            <input
              type="text"
              value={siteDraft.name}
              onChange={(e) => setSiteDraft({ ...siteDraft, name: e.target.value })}
              className="mt-1 w-full min-h-[2.5rem] rounded-xl bg-white/5 border border-white/15 px-3 text-white"
            />
          </label>
          <label>
            Contact Email
            <input
              type="email"
              value={siteDraft.contactEmail}
              onChange={(e) => setSiteDraft({ ...siteDraft, contactEmail: e.target.value })}
              className="mt-1 w-full min-h-[2.5rem] rounded-xl bg-white/5 border border-white/15 px-3 text-white"
            />
          </label>
          <label>
            Contact Phone / WhatsApp
            <input
              type="text"
              value={siteDraft.contactPhone}
              onChange={(e) => setSiteDraft({ ...siteDraft, contactPhone: e.target.value })}
              className="mt-1 w-full min-h-[2.5rem] rounded-xl bg-white/5 border border-white/15 px-3 text-white"
            />
          </label>
        </div>

        <div>
          <div className="text-xs font-semibold text-white/70 mb-2">Active Website Category / Archetype</div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {ARCHETYPES.map((a) => {
              const active = siteDraft.activeArchetype === a.id;
              return (
                <button
                  key={a.id}
                  type="button"
                  onClick={() =>
                    setSiteDraft({
                      ...siteDraft,
                      activeArchetype: a.id,
                      enabledModules: a.modules,
                    })
                  }
                  className={`p-3 rounded-xl border text-left text-xs transition-all flex items-center justify-between ${
                    active
                      ? 'border-[#cf8047] bg-[#cf8047]/20 text-white font-semibold'
                      : 'border-white/10 bg-white/5 text-white/70 hover:bg-white/10'
                  }`}
                >
                  <span>{a.label}</span>
                  {active && <Check className="w-3.5 h-3.5 text-[#cf8047]" />}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <div className="text-xs font-semibold text-white/70 mb-2">Enabled CMS Modules</div>
          <div className="flex flex-wrap gap-2">
            {ALL_MODULES.map((m) => {
              const on = siteDraft.enabledModules.includes(m);
              return (
                <button
                  key={m}
                  type="button"
                  onClick={() =>
                    setSiteDraft({
                      ...siteDraft,
                      enabledModules: on
                        ? siteDraft.enabledModules.filter((x) => x !== m)
                        : [...siteDraft.enabledModules, m],
                    })
                  }
                  className={`px-3 py-1.5 rounded-lg text-xs border capitalize ${
                    on
                      ? 'border-[#cf8047] bg-[#cf8047]/20 text-[#f6c9a5]'
                      : 'border-white/15 bg-white/5 text-white/55'
                  }`}
                >
                  {m.replace('_', ' ')}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
