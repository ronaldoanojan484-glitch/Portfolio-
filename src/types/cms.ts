export type LangCode = 'en' | 'ta' | 'si';

export type WebsiteArchetype =
  | 'aac_studio'
  | 'business'
  | 'hotel_bungalow'
  | 'restaurant'
  | 'ecommerce'
  | 'portfolio'
  | 'wedding_website'
  | 'wedding_card'
  | 'education'
  | 'travel_tourism'
  | 'booking'
  | 'service_provider'
  | 'blog'
  | 'landing_page'
  | 'custom';

export type AdminRole = 'master_admin' | 'editor' | 'media_manager' | 'viewer';

export type EnquiryStatus = 'New' | 'Reviewed' | 'Quoted' | 'Archived';

export type TrilingualText = {
  en: string;
  ta: string;
  si: string;
};

export interface SiteConfig {
  id: string;
  name: string;
  tagline: TrilingualText;
  status: 'live' | 'maintenance';
  maintenanceMessage: TrilingualText;
  activeArchetype: WebsiteArchetype;
  enabledModules: string[];
  defaultLang: LangCode;
  enabledLanguages: {
    en: boolean;
    ta: boolean;
    si: boolean;
  };
  contactEmail: string;
  contactPhone: string;
}

export interface ThemeSettings {
  mode: 'light' | 'dark';
  tokens: {
    background: string;
    foreground: string;
    ink: string;
    surface: string;
    accent: string;
    accentFrom: string;
    accentTo: string;
    fontDisplay: string;
    fontSizeScale: number;
    borderRadiusPx: number;
    shadowIntensity: 'none' | 'subtle' | 'elevated';
    glowEffects: boolean;
    scrollAnimations: boolean;
    loadingAnimation: boolean;
    threeDEffects: boolean;
  };
  header: {
    showClock: boolean;
    showLanguageSwitcher: boolean;
    sticky: boolean;
  };
  footer: {
    tagline: TrilingualText;
    copyright: string;
  };
}

export interface LogoSettings {
  lightUrl: string;
  darkUrl: string;
  faviconUrl: string;
  wordmark: string;
  showStarMark: boolean;
  widthPx: number;
  heightPx: number;
  position: 'left' | 'center';
  backgroundStyle: 'transparent' | 'pill' | 'obsidian';
}

export interface BackgroundConfig {
  id: string;
  scope: 'global' | 'hero' | 'section' | 'category' | 'product' | 'page' | 'card' | 'footer';
  label: string;
  bgType: 'color' | 'gradient' | 'image' | 'video';
  value: string;
  mobileValue: string;
  mediaId?: string;
  position: string;
  size: string;
  overlayColor: string;
  overlayOpacity: number;
  blurPx: number;
  parallax: boolean;
}

export interface MediaVersion {
  version: number;
  url: string;
  updatedAt: string;
  note: string;
}

export interface MediaAsset {
  id: string;
  type: 'image' | 'video';
  title: string;
  category: string;
  url: string;
  mobileUrl: string;
  mimeType: string;
  bytes: number;
  width: number;
  height: number;
  aspectRatio: string;
  focalX: number;
  focalY: number;
  alt: TrilingualText;
  autoplay: boolean;
  muted: boolean;
  loop: boolean;
  posterUrl: string;
  currentVersion: number;
  versions: MediaVersion[];
}

export interface CmsSection {
  id: string;
  type:
    | 'hero'
    | 'about'
    | 'pillars'
    | 'services'
    | 'portfolio'
    | 'wedding'
    | 'pricing'
    | 'qr'
    | 'stats'
    | 'faq'
    | 'archetype_showcase'
    | 'custom_block';
  label: string;
  visible: boolean;
  sortOrder: number;
  layout: 'full' | 'split' | 'grid';
  bgId?: string;
  content: {
    en: Record<string, unknown>;
    ta: Record<string, unknown>;
    si: Record<string, unknown>;
  };
}

export interface CmsPage {
  id: string;
  slug: string;
  title: TrilingualText;
  template: 'landing' | 'standard' | 'gallery' | 'booking' | 'blog';
  status: 'published' | 'draft' | 'hidden';
  scheduledAt?: string;
  sortOrder: number;
  deletedAt?: string | null;
  bgId?: string;
  seo: {
    metaTitle: string;
    metaDescription: string;
    keywords: string;
    canonicalUrl: string;
    ogTitle: string;
    ogDescription: string;
    indexingEnabled: boolean;
  };
  sections: CmsSection[];
}

export interface CmsCategory {
  id: string;
  parentId?: string | null;
  moduleScope: string;
  slug: string;
  name: TrilingualText;
  description: TrilingualText;
  icon: string;
  imageId?: string;
  bgId?: string;
  sortOrder: number;
  enabled: boolean;
}

export interface DomainItem {
  id: string;
  itemType:
    | 'service'
    | 'product'
    | 'portfolio'
    | 'blog'
    | 'gallery'
    | 'testimonial'
    | 'faq'
    | 'pricing'
    | 'qr'
    | 'room'
    | 'menu_item'
    | 'course'
    | 'tour'
    | 'booking_slot';
  categoryId?: string;
  title: TrilingualText;
  subtitle: TrilingualText;
  description: TrilingualText;
  priceLkr?: string;
  badge?: string;
  url?: string;
  mediaId?: string;
  consentVerified: boolean;
  visible: boolean;
  sortOrder: number;
  meta: Record<string, unknown>;
}

export interface FormConfig {
  id: string;
  name: string;
  title: TrilingualText;
  submitLabel: TrilingualText;
  consentText: TrilingualText;
  disclaimerText: TrilingualText;
  enabledFields: string[];
}

export interface CustomerMessage {
  id: string;
  createdAt: string;
  formId: string;
  name: string;
  phone: string;
  email: string;
  preferredLanguage: string;
  serviceCategory: string;
  businessName: string;
  budgetRange: string;
  targetDate: string;
  referenceLink: string;
  brief: string;
  status: EnquiryStatus;
  summaryText: string;
}

export interface SeoAeoGeoConfig {
  sitemapEnabled: boolean;
  robotsTxt: string;
  canonicalBase: string;
  organizationName: string;
  entityType: string;
  country: string;
  city: string;
  serviceAreas: string;
  languagesSpoken: string;
  authoritativeSummary: string;
  structuredDataJson: string;
}

export interface StaffUserPublic {
  id: string;
  email: string;
  role: AdminRole;
  isActive: boolean;
  createdAt: string;
}

export interface SessionInfoPublic {
  id: string;
  createdAt: string;
  lastSeenAt: string;
  expiresAt: string;
  userAgent: string;
  ipMask: string;
  current?: boolean;
}

export interface LoginAttemptRecord {
  id: string;
  timestamp: string;
  success: boolean;
  ipMask: string;
  reason: string;
}

export interface ActivityLogRecord {
  id: string;
  timestamp: string;
  actor: string;
  action: string;
  target: string;
}

export interface VersionHistoryEntry {
  id: string;
  timestamp: string;
  actor: string;
  entityType: string;
  entityId: string;
  action: string;
  summary: string;
  snapshotBefore: unknown;
  snapshotAfter: unknown;
}

export interface BackupRecordPublic {
  id: string;
  createdAt: string;
  type: 'auto' | 'manual';
  scope: 'full' | 'db' | 'media' | 'settings';
  checksum: string;
  sizeBytes: number;
  verified: boolean;
  protectedLastValid: boolean;
}

export interface AnalyticsSummary {
  totalVisits: number;
  pageViews: Record<string, number>;
  devices: {
    mobile: number;
    desktop: number;
    tablet: number;
  };
  sources: Record<string, number>;
  recentEvents: Array<{
    timestamp: string;
    path: string;
    device: string;
    source: string;
  }>;
  brokenLinks: Array<{
    url: string;
    status: string;
    ok: boolean;
    checkedAt: string;
  }>;
}

export interface PublicSitePayload {
  site: SiteConfig;
  theme: ThemeSettings;
  logo: LogoSettings;
  backgrounds: BackgroundConfig[];
  media: MediaAsset[];
  pages: CmsPage[];
  categories: CmsCategory[];
  domainItems: DomainItem[];
  forms: FormConfig[];
  seoAeoGeo: SeoAeoGeoConfig;
}

export interface AdminStatePayload extends PublicSitePayload {
  messages: CustomerMessage[];
  analytics: AnalyticsSummary;
  versionHistory: VersionHistoryEntry[];
  backups: BackupRecordPublic[];
  security: {
    twoFactorEnabled: boolean;
    idleTimeoutMinutes: number;
    staffUsers: StaffUserPublic[];
    activeSessions: SessionInfoPublic[];
    loginHistory: LoginAttemptRecord[];
    activityLogs: ActivityLogRecord[];
    failedAlertCount: number;
  };
  storageStats: {
    mediaCount: number;
    totalBytes: number;
    backupCount: number;
  };
}
