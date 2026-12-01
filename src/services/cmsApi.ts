import type {
  AdminStatePayload,
  BackgroundConfig,
  CmsCategory,
  CmsPage,
  DomainItem,
  FormConfig,
  LogoSettings,
  MediaAsset,
  PublicSitePayload,
  SeoAeoGeoConfig,
  SiteConfig,
  ThemeSettings,
} from '../types/cms';

// In-memory Bearer token fallback alongside HttpOnly cookie (never persisted in localStorage/sessionStorage)
let memoryBearerToken: string | null = null;

export function setMemoryBearerToken(token: string | null) {
  memoryBearerToken = token;
}

export function getMemoryBearerToken(): string | null {
  return memoryBearerToken;
}

async function apiRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers || {});
  headers.set('X-Requested-With', 'XMLHttpRequest');
  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  if (memoryBearerToken && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${memoryBearerToken}`);
  }

  const res = await fetch(path, {
    ...options,
    headers,
    credentials: 'include',
  });

  const text = await res.text();
  let json: Record<string, unknown> = {};
  if (text) {
    try {
      json = JSON.parse(text) as Record<string, unknown>;
    } catch {
      json = {};
    }
  }

  if (!res.ok) {
    const errMsg = typeof json.error === 'string' ? json.error : `Request failed (${res.status})`;
    throw new Error(errMsg);
  }

  return json as T;
}

export const cmsApi = {
  // Public
  getPublicSite: () => apiRequest<PublicSitePayload>('/api/public/site'),
  submitEnquiry: (payload: Record<string, unknown>) =>
    apiRequest<{ ok: boolean; id: string; summaryText: string }>('/api/public/enquiries', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  trackVisit: (path: string, device: string, source: string) =>
    apiRequest<{ ok: boolean }>('/api/public/track', {
      method: 'POST',
      body: JSON.stringify({ path, device, source }),
    }).catch(() => ({ ok: false })),

  // Auth
  loginWithPin: (pin: string, email?: string) =>
    apiRequest<{
      authenticated?: boolean;
      requires2fa?: boolean;
      pendingToken?: string;
      token?: string;
      actor?: string;
      role?: string;
    }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ pin, email: email || '' }),
    }),
  verify2fa: (pendingToken: string, code: string) =>
    apiRequest<{ authenticated: boolean; token?: string; actor?: string; role?: string }>(
      '/api/auth/verify-2fa',
      {
        method: 'POST',
        body: JSON.stringify({ pendingToken, code }),
      }
    ),
  checkSession: () =>
    apiRequest<{ authenticated: boolean; actor?: string; role?: string; expiresAt?: string }>(
      '/api/auth/session'
    ),
  logout: () => apiRequest<{ ok: boolean }>('/api/auth/logout', { method: 'POST' }),
  requestRecovery: (email: string) =>
    apiRequest<{ ok: boolean; message: string }>('/api/auth/recover/request', {
      method: 'POST',
      body: JSON.stringify({ email }),
    }),
  confirmRecovery: (token: string, newPin: string) =>
    apiRequest<{ ok: boolean }>('/api/auth/recover/confirm', {
      method: 'POST',
      body: JSON.stringify({ token, newPin }),
    }),

  // Admin state & mutations
  getAdminState: () => apiRequest<AdminStatePayload>('/api/admin/state'),
  updateSite: (site: Partial<SiteConfig>) =>
    apiRequest<AdminStatePayload>('/api/admin/site', {
      method: 'PUT',
      body: JSON.stringify(site),
    }),
  updateTheme: (theme: Partial<ThemeSettings>) =>
    apiRequest<AdminStatePayload>('/api/admin/theme', {
      method: 'PUT',
      body: JSON.stringify(theme),
    }),
  updateLogo: (logo: Partial<LogoSettings>) =>
    apiRequest<AdminStatePayload>('/api/admin/logo', {
      method: 'PUT',
      body: JSON.stringify(logo),
    }),
  updateBackgrounds: (backgrounds: BackgroundConfig[]) =>
    apiRequest<AdminStatePayload>('/api/admin/backgrounds', {
      method: 'PUT',
      body: JSON.stringify({ backgrounds }),
    }),
  uploadMedia: (payload: {
    type: 'image' | 'video';
    title: string;
    category: string;
    dataUrl: string;
    replaceId?: string;
    width?: number;
    height?: number;
    aspectRatio?: string;
    focalX?: number;
    focalY?: number;
    altEn?: string;
    altTa?: string;
    altSi?: string;
    autoplay?: boolean;
    muted?: boolean;
    loop?: boolean;
  }) =>
    apiRequest<AdminStatePayload>('/api/admin/media/upload', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateMediaMeta: (id: string, data: Partial<MediaAsset> & { restoreVersion?: number }) =>
    apiRequest<AdminStatePayload>(`/api/admin/media/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
  deleteMedia: (id: string) =>
    apiRequest<AdminStatePayload>(`/api/admin/media/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),
  savePages: (pages: CmsPage[]) =>
    apiRequest<AdminStatePayload>('/api/admin/pages', {
      method: 'PUT',
      body: JSON.stringify({ pages }),
    }),
  saveCategories: (categories: CmsCategory[]) =>
    apiRequest<AdminStatePayload>('/api/admin/categories', {
      method: 'PUT',
      body: JSON.stringify({ categories }),
    }),
  saveDomainItems: (domainItems: DomainItem[]) =>
    apiRequest<AdminStatePayload>('/api/admin/domain-items', {
      method: 'PUT',
      body: JSON.stringify({ domainItems }),
    }),
  saveForms: (forms: FormConfig[]) =>
    apiRequest<AdminStatePayload>('/api/admin/forms', {
      method: 'PUT',
      body: JSON.stringify({ forms }),
    }),
  updateMessageStatus: (id: string, status: string) =>
    apiRequest<AdminStatePayload>(`/api/admin/messages/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),
  deleteMessage: (id: string) =>
    apiRequest<AdminStatePayload>(`/api/admin/messages/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),
  clearMessages: () =>
    apiRequest<AdminStatePayload>('/api/admin/messages', { method: 'DELETE' }),
  saveSeo: (seo: Partial<SeoAeoGeoConfig>) =>
    apiRequest<AdminStatePayload>('/api/admin/seo', {
      method: 'PUT',
      body: JSON.stringify(seo),
    }),
  checkBrokenLinks: () =>
    apiRequest<AdminStatePayload>('/api/admin/analytics/check-links', { method: 'POST' }),
  undoVersion: () =>
    apiRequest<AdminStatePayload>('/api/admin/version/undo', { method: 'POST' }),
  redoVersion: () =>
    apiRequest<AdminStatePayload>('/api/admin/version/redo', { method: 'POST' }),
  createBackup: (scope: 'full' | 'db' | 'media' | 'settings') =>
    apiRequest<AdminStatePayload>('/api/admin/backups', {
      method: 'POST',
      body: JSON.stringify({ scope }),
    }),
  restoreBackup: (id: string) =>
    apiRequest<AdminStatePayload>(`/api/admin/backups/${encodeURIComponent(id)}/restore`, {
      method: 'POST',
    }),
  deleteBackup: (id: string) =>
    apiRequest<AdminStatePayload>(`/api/admin/backups/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),
  changePin: (currentPin: string, newPin: string) =>
    apiRequest<AdminStatePayload>('/api/admin/security/change-pin', {
      method: 'POST',
      body: JSON.stringify({ currentPin, newPin }),
    }),
  setup2fa: () =>
    apiRequest<{ secret: string; otpAuthUri: string }>('/api/admin/security/2fa/setup', {
      method: 'POST',
    }),
  toggle2fa: (enable: boolean, code?: string) =>
    apiRequest<AdminStatePayload>('/api/admin/security/2fa/toggle', {
      method: 'POST',
      body: JSON.stringify({ enable, code }),
    }),
  updateSecuritySettings: (idleTimeoutMinutes: number) =>
    apiRequest<AdminStatePayload>('/api/admin/security/settings', {
      method: 'PUT',
      body: JSON.stringify({ idleTimeoutMinutes }),
    }),
  revokeSession: (id: string) =>
    apiRequest<AdminStatePayload>(`/api/admin/security/sessions/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),
  addStaffUser: (email: string, role: string, pin: string) =>
    apiRequest<AdminStatePayload>('/api/admin/security/users', {
      method: 'POST',
      body: JSON.stringify({ email, role, pin }),
    }),
  deleteStaffUser: (id: string) =>
    apiRequest<AdminStatePayload>(`/api/admin/security/users/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),
  aiAssist: (payload: {
    task:
      | 'write_content'
      | 'improve_content'
      | 'seo_meta'
      | 'category_desc'
      | 'generate_faqs'
      | 'layout_improvements'
      | 'image_suggestions'
      | 'accessibility_perf_audit';
    language: 'en' | 'ta' | 'si';
    context: string;
  }) =>
    apiRequest<{ draft: string; disclaimer: string }>('/api/ai/assist', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
};
