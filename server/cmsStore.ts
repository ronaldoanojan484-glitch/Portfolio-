import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import type {
  AdminRole,
  AdminStatePayload,
  AnalyticsSummary,
  BackgroundConfig,
  BackupRecordPublic,
  CmsCategory,
  CmsPage,
  CustomerMessage,
  DomainItem,
  FormConfig,
  LogoSettings,
  MediaAsset,
  PublicSitePayload,
  SeoAeoGeoConfig,
  SiteConfig,
  ThemeSettings,
  VersionHistoryEntry,
} from '../src/types/cms.ts';

export interface StaffUserInternal {
  id: string;
  email: string;
  role: AdminRole;
  passwordHash: string;
  passwordSalt: string;
  isActive: boolean;
  createdAt: string;
}

export interface SessionInternal {
  id: string;
  tokenHash: string;
  actor: string;
  role: AdminRole;
  createdAt: string;
  lastSeenAt: string;
  expiresAt: string;
  userAgent: string;
  ipMask: string;
}

export interface BackupInternal extends BackupRecordPublic {
  snapshotJson: string;
}

export interface RecoveryTokenInternal {
  tokenHash: string;
  expiresAt: string;
  used: boolean;
}

export interface CmsDatabase {
  site: SiteConfig;
  theme: ThemeSettings;
  logo: LogoSettings;
  backgrounds: BackgroundConfig[];
  media: MediaAsset[];
  pages: CmsPage[];
  categories: CmsCategory[];
  domainItems: DomainItem[];
  forms: FormConfig[];
  messages: CustomerMessage[];
  seoAeoGeo: SeoAeoGeoConfig;
  analytics: AnalyticsSummary;
  versionHistory: VersionHistoryEntry[];
  redoStack: VersionHistoryEntry[];
  backups: BackupInternal[];
  security: {
    pinSalt: string;
    pinHash: string;
    twoFactorEnabled: boolean;
    totpSecret: string;
    idleTimeoutMinutes: number;
    staffUsers: StaffUserInternal[];
    activeSessions: SessionInternal[];
    loginHistory: Array<{
      id: string;
      timestamp: string;
      success: boolean;
      ipMask: string;
      reason: string;
    }>;
    activityLogs: Array<{
      id: string;
      timestamp: string;
      actor: string;
      action: string;
      target: string;
    }>;
    recoveryTokens: RecoveryTokenInternal[];
  };
}

const DATA_DIR = path.resolve(process.cwd(), '.aac-data');
export const UPLOADS_DIR = path.join(DATA_DIR, 'uploads');
const DB_FILE = path.join(DATA_DIR, 'cms-db.json');

// Precomputed salted scrypt digest (zero plaintext credential in source)
const INITIAL_PIN_SALT = '8c85cf318946dd0dd0da1deb15fa3eef';
const INITIAL_PIN_HASH =
  'fec3f1d2750025f05172bbc92326956d0c19d32ea56a6970e6055e36eada03943313a1de821c7c6ff42e8ce1edb423ab36f318a1a386fb6406264cc226ed0188';

function ensureDirs(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  }
}

function createInitialDb(): CmsDatabase {
  const heroMediaId = 'media_hero_studio';
  const nowIso = new Date().toISOString();

  const initialPages: CmsPage[] = [
    {
      id: 'page_home',
      slug: '/',
      title: {
        en: 'Home',
        ta: 'முகப்பு',
        si: 'මුල් පිටුව',
      },
      template: 'landing',
      status: 'published',
      sortOrder: 1,
      deletedAt: null,
      bgId: 'bg_hero',
      seo: {
        metaTitle: 'AAC Royal Art Creation — Premium Digital Experiences',
        metaDescription:
          'Websites, wedding experiences, digital identity, creative design and custom digital solutions — built around your goals and budget.',
        keywords:
          'AAC Royal Art Creation, Sri Lanka web design, wedding website, digital wedding card, QR visiting card',
        canonicalUrl: '/',
        ogTitle: 'AAC Royal Art Creation — Premium Digital Experiences',
        ogDescription:
          'Websites, wedding experiences, digital identity, creative design and custom digital solutions.',
        indexingEnabled: true,
      },
      sections: [
        {
          id: 'sec_hero',
          type: 'hero',
          label: 'Hero Showcase',
          visible: true,
          sortOrder: 1,
          layout: 'split',
          bgId: 'bg_hero',
          content: {
            en: {
              eyebrow: 'AAC Royal Art Creation',
              headlineLine1: 'We create digital',
              headlineLine2: 'experiences that help',
              headlineLine3: 'your ideas grow.',
              subtitle:
                'Websites, wedding experiences, digital identity, creative design and custom solutions — built around your goals and budget.',
              badge: '6 Divisions · English, Tamil & Sinhala · Sri Lanka',
              ctaPrimary: 'Request Quotation',
              ctaSecondary: 'Explore Services',
              slide1Cap: 'Business Website Studio',
              slide1Title: 'Hotels, shops, cafés & services.',
              slide2Cap: 'Wedding Studio',
              slide2Title: 'Multilingual sites & digital cards.',
              slide3Cap: 'Digital Identity & QR',
              slide3Title: 'Instant QR visiting cards & hubs.',
            },
            ta: {
              eyebrow: 'AAC Royal Art Creation',
              headlineLine1: 'உங்கள் யோசனைகளை',
              headlineLine2: 'வளர்க்கும் டிஜிட்டல்',
              headlineLine3: 'அனுபவங்கள்.',
              subtitle:
                'வணிக இணையதளங்கள், திருமண அனுபவங்கள், டிஜிட்டல் அடையாளம், படைப்பாற்றல் வடிவமைப்பு மற்றும் தனிப்பயன் தீர்வுகள் — உங்கள் இலக்குகளுக்கும் பட்ஜெட்டிற்கும் ஏற்ப.',
              badge: '6 பிரிவுகள் · தமிழ், English & සිංහල · இலங்கை',
              ctaPrimary: 'விலைப்பட்டியல் கோரவும்',
              ctaSecondary: 'சேவைகளை பார்க்கவும்',
              slide1Cap: 'வணிக இணையதள ஸ்டுடியோ',
              slide1Title: 'ஹோட்டல்கள், கடைகள் & சேவைகள்.',
              slide2Cap: 'திருமண ஸ்டுடியோ',
              slide2Title: 'மும்மொழி தளங்கள் & டிஜிட்டல் கார்டுகள்.',
              slide3Cap: 'டிஜிட்டல் அடையாளம் & QR',
              slide3Title: 'விரைவு QR விசிட்டிங் கார்டுகள்.',
            },
            si: {
              eyebrow: 'AAC Royal Art Creation',
              headlineLine1: 'ඔබේ අදහස්',
              headlineLine2: 'වර්ධනය කරන',
              headlineLine3: 'ඩිජිටල් අත්දැකීම්.',
              subtitle:
                'ව්‍යාපාරික වෙබ් අඩවි, මංගල අත්දැකීම්, ඩිජිටල් අනන්‍යතාව, නිර්මාණශීලී සැලසුම් සහ අභිරුචි විසඳුම් — ඔබේ ඉලක්ක සහ අයවැය අනුව.',
              badge: 'අංශ 6ක් · සිංහල, தமிழ் & English · ශ්‍රී ලංකාව',
              ctaPrimary: 'මිල ගණන් ඉල්ලන්න',
              ctaSecondary: 'සේවා බලන්න',
              slide1Cap: 'ව්‍යාපාරික වෙබ් මැදිරිය',
              slide1Title: 'හෝටල්, වෙළඳසැල් සහ සේවා.',
              slide2Cap: 'මංගල මැදිරිය',
              slide2Title: 'ත්‍රිභාෂා වෙබ් හා ඩිජිටල් කාඩ්.',
              slide3Cap: 'ඩිජිටල් අනන්‍යතාව සහ QR',
              slide3Title: 'ක්ෂණික QR ව්‍යාපාරික කාඩ්.',
            },
          },
        },
        {
          id: 'sec_about',
          type: 'about',
          label: 'Studio Approach',
          visible: true,
          sortOrder: 2,
          layout: 'split',
          content: {
            en: {
              eyebrow: 'Studio Approach',
              note: 'One destination to inspect services, demos, starting prices & request a tailored quote.',
              headlineMain: 'Premium Digital Experiences.',
              headlineSub:
                ' Affordable Business Solutions. Reliable Long-Term Support — built clearly in English, Tamil & Sinhala.',
              p1Title: 'Clear Scope',
              p1Copy: 'Transparent inclusions, exclusions & milestone quotes before coding begins.',
              p2Title: 'Mobile-First Craft',
              p2Copy: 'Tested for Android & iOS readability with fast, purposeful motion.',
              p3Title: 'Long-Term Care',
              p3Copy: 'Reliable post-launch support, QR testing, and clean asset governance.',
            },
            ta: {
              eyebrow: 'ஸ்டுடியோ அணுகுமுறை',
              note: 'சேவைகள், மாதிரிகள், ஆரம்ப விலைகள் மற்றும் விலைப்பட்டியல் கோரிக்கையை ஒரே இடத்தில் காணலாம்.',
              headlineMain: 'பிரீமியம் டிஜிட்டல் அனுபவங்கள்.',
              headlineSub:
                ' மலிவு விலை வணிக தீர்வுகள். நம்பகமான நீண்டகால ஆதரவு — தமிழ், English மற்றும் සිංහල மொழிகளில்.',
              p1Title: 'தெளிவான திட்டம்',
              p1Copy: 'பணி தொடங்கும் முன் சேர்க்கைகள், விலக்குகள் மற்றும் விலை விவரங்கள் தெளிவாக வழங்கப்படும்.',
              p2Title: 'மொபைல்-முதல் வடிவமைப்பு',
              p2Copy: 'Android மற்றும் iOS திரைகளில் தெளிவாகவும் வேகமாகவும் இயங்கும் வகையில் சோதனை செய்யப்பட்டது.',
              p3Title: 'நீண்டகால ஆதரவு',
              p3Copy: 'வெளியீட்டிற்குப் பிறகும் நம்பகமான பராமரிப்பு மற்றும் QR சோதனை.',
            },
            si: {
              eyebrow: 'අපගේ ප්‍රවේශය',
              note: 'සේවා, උදාහරණ, ආරම්භක මිල ගණන් සහ විමසීම් එකම තැනකින්.',
              headlineMain: 'ප්‍රිමියම් ඩිජිටල් අත්දැකීම්.',
              headlineSub:
                ' දැරිය හැකි ව්‍යාපාරික විසඳුම්. විශ්වාසනීය දිගුකාලීන සහාය — සිංහල, දෙමළ සහ ඉංග්‍රීසි භාෂාවලින්.',
              p1Title: 'පැහැදිලි විෂය පථය',
              p1Copy: 'වැඩ ආරම්භ කිරීමට පෙර ඇතුළත් දෑ, බැහැර කිරීම් සහ මිල පැහැදිලිව දැක්වේ.',
              p2Title: 'ජංගම-මුල් නිර්මාණ',
              p2Copy: 'Android සහ iOS දුරකථන සඳහා පහසුවෙන් කියවිය හැකි පරිදි පරීක්ෂා කර ඇත.',
              p3Title: 'දිගුකාලීන සහාය',
              p3Copy: 'දියත් කිරීමෙන් පසු විශ්වාසනීය නඩත්තු හා QR පරීක්ෂාව.',
            },
          },
        },
        {
          id: 'sec_pillars',
          type: 'pillars',
          label: 'Brand Pillars Band',
          visible: true,
          sortOrder: 3,
          layout: 'grid',
          content: {
            en: { pill1: 'Design', pill2: 'Royal', pill4: 'Grow' },
            ta: { pill1: 'வடிவமைப்பு', pill2: 'தரம்', pill4: 'வளர்ச்சி' },
            si: { pill1: 'නිර්මාණය', pill2: 'රාජකීය', pill4: 'දියුණුව' },
          },
        },
        {
          id: 'sec_services',
          type: 'services',
          label: 'Six Service Divisions',
          visible: true,
          sortOrder: 4,
          layout: 'full',
          content: {
            en: {
              eyebrow: 'Six Service Divisions',
              heading: 'What AAC crafts for you',
              sub: 'Tap any division to inspect included services, deliverables & scope notes.',
            },
            ta: {
              eyebrow: 'ஆறு சேவை பிரிவுகள்',
              heading: 'AAC வழங்கும் சேவைகள்',
              sub: 'சேர்க்கப்பட்டுள்ள சேவைகள் மற்றும் விவரங்களை பார்க்க எந்தப் பிரிவையும் தட்டவும்.',
            },
            si: {
              eyebrow: 'සේවා අංශ හය',
              heading: 'AAC මඟින් ඔබට ලබාදෙන සේවා',
              sub: 'ඇතුළත් සේවා සහ විස්තර බැලීමට ඕනෑම අංශයක් තෝරන්න.',
            },
          },
        },
        {
          id: 'sec_portfolio',
          type: 'portfolio',
          label: 'Portfolio & Demo Register',
          visible: true,
          sortOrder: 5,
          layout: 'grid',
          content: {
            en: {
              eyebrow: 'Portfolio & Demo Register',
              heading: 'Selected Demos & References',
              rule: 'Explicit status rule: Live Project is used only for approved client work; Concept Demo for illustrative builds; Design Reference for visual exploration.',
            },
            ta: {
              eyebrow: 'மாதிரிகள் & டெமோ பதிவு',
              heading: 'தேர்ந்தெடுக்கப்பட்ட மாதிரிகள்',
              rule: 'வெளிப்படைத்தன்மை விதி: வாடிக்கையாளர் அனுமதி பெற்றவை மட்டுமே Live Project எனக் காட்டப்படும்; மாதிரிகள் Concept Demo அல்லது Design Reference எனத் தெளிவாகக் குறிக்கப்படும்.',
            },
            si: {
              eyebrow: 'නිර්මාණ සහ ආදර්ශන ලේඛනය',
              heading: 'තෝරාගත් ආදර්ශන',
              rule: 'පැහැදිලි රීතිය: පාරිභෝගික අවසරය ඇති ව්‍යාපෘති පමණක් Live Project ලෙස දක්වනු ලැබේ; ආදර්ශන Concept Demo හෝ Design Reference ලෙස සඳහන් වේ.',
            },
          },
        },
        {
          id: 'sec_wedding',
          type: 'wedding',
          label: 'Wedding Studio Spotlight',
          visible: true,
          sortOrder: 6,
          layout: 'split',
          content: {
            en: {
              eyebrow: 'Featured Studio',
              heading: 'Wedding Websites & Digital Wedding Cards',
              copy: 'Personal, elegant, mobile-first wedding experiences designed to share seamlessly via WhatsApp, QR code, and custom URLs in English, Tamil & Sinhala.',
              privacy:
                'Privacy rule: Couple photos and personal event details are published only with explicit customer permission.',
              cta: 'Plan Your Wedding Invite',
            },
            ta: {
              eyebrow: 'சிறப்பு ஸ்டுடியோ',
              heading: 'திருமண இணையதளங்கள் & டிஜிட்டல் அழைப்பிதழ்கள்',
              copy: 'தமிழ், English மற்றும் සිංහල மொழிகளில் WhatsApp மற்றும் QR மூலம் எளிதாகப் பகிரக்கூடிய நேர்த்தியான திருமண அனுபவங்கள்.',
              privacy:
                'தனியுரிமை விதி: தம்பதியரின் புகைப்படங்கள் மற்றும் தனிப்பட்ட விவரங்கள் நேரடி அனுமதியின்றி வெளியிடப்படாது.',
              cta: 'திருமண அழைப்பிதழ் திட்டமிடவும்',
            },
            si: {
              eyebrow: 'විශේෂ මැදිරිය',
              heading: 'මංගල වෙබ් අඩවි සහ ඩිජිටල් ආරාධනා',
              copy: 'සිංහල, දෙමළ සහ ඉංග්‍රීසි භාෂාවලින් WhatsApp සහ QR මඟින් පහසුවෙන් බෙදාගත හැකි අලංකාර මංගල අත්දැකීම්.',
              privacy:
                'පෞද්ගලිකත්ව රීතිය: යුවළගේ ඡායාරූප හා පෞද්ගලික තොරතුරු පැහැදිලි අවසරයකින් තොරව ප්‍රකාශයට පත් නොකෙරේ.',
              cta: 'මංගල ආරාධනාව සැලසුම් කරන්න',
            },
          },
        },
        {
          id: 'sec_pricing',
          type: 'pricing',
          label: 'Pricing Framework (LKR)',
          visible: true,
          sortOrder: 7,
          layout: 'grid',
          content: {
            en: {
              eyebrow: 'Pricing Framework — Proposed Starting Guide',
              heading: 'Transparent Starting Ranges (LKR)',
              disclaimer:
                'Note: Prices shown are planning placeholders, not final quotations. Final cost depends on page count, features, integrations, content, revisions, domain/hosting, licensed assets, and support.',
            },
            ta: {
              eyebrow: 'விலை கட்டமைப்பு — ஆரம்ப வழிகாட்டி',
              heading: 'ஆரம்ப விலை வரம்புகள் (LKR)',
              disclaimer:
                'குறிப்பு: இவை திட்டமிடல் ஆரம்ப விலைகள் மட்டுமே; இறுதி விலை அல்ல.',
            },
            si: {
              eyebrow: 'මිල ගණන් රාමුව — ආරම්භක මාර්ගෝපදේශය',
              heading: 'ආරම්භක මිල පරාසයන් (LKR)',
              disclaimer:
                'සටහන: මෙහි දැක්වෙන මිල ගණන් සැලසුම් මාර්ගෝපදේශ පමණි.',
            },
          },
        },
        {
          id: 'sec_qr',
          type: 'qr',
          label: 'QR Register',
          visible: true,
          sortOrder: 8,
          layout: 'grid',
          content: {
            en: { eyebrow: 'QR Register & Verification', heading: 'Supplied QR Destinations' },
            ta: { eyebrow: 'QR பதிவு & சரிபார்ப்பு', heading: 'வழங்கப்பட்ட QR முகவரிகள்' },
            si: { eyebrow: 'QR ලේඛනය සහ පරීක්ෂාව', heading: 'සැපයූ QR ගමනාන්ත' },
          },
        },
        {
          id: 'sec_stats',
          type: 'stats',
          label: 'Architecture & Standards',
          visible: true,
          sortOrder: 9,
          layout: 'full',
          content: {
            en: {
              eyebrow: 'Architecture & Standards',
              heading: 'Structured workflow from brief to verified launch.',
            },
            ta: {
              eyebrow: 'கட்டமைப்பு & தரம்',
              heading: 'திட்டம் முதல் வெளியீடு வரை ஒழுங்கமைக்கப்பட்ட செயல்முறை.',
            },
            si: {
              eyebrow: 'ව්‍යුහය සහ ප්‍රමිතිය',
              heading: 'විමසීමේ සිට අනුමත දියත් කිරීම දක්වා විධිමත් ක්‍රියාවලිය.',
            },
          },
        },
        {
          id: 'sec_faq',
          type: 'faq',
          label: 'Frequently Asked Questions',
          visible: true,
          sortOrder: 10,
          layout: 'full',
          content: {
            en: { eyebrow: 'FAQ', heading: 'Common Questions' },
            ta: { eyebrow: 'FAQ', heading: 'பொதுவான கேள்விகள்' },
            si: { eyebrow: 'FAQ', heading: 'නිතර අසන ප්‍රශ්න' },
          },
        },
      ],
    },
  ];

  const categories: CmsCategory[] = [
    {
      id: 'cat_web',
      parentId: null,
      moduleScope: 'services',
      slug: 'web-experiences',
      name: { en: 'Web & Business', ta: 'வணிக இணையதளம்', si: 'ව්‍යාපාරික වෙබ්' },
      description: {
        en: 'Commercial websites, hotel showcases, and interactive apps.',
        ta: 'வணிக தளங்கள், ஹோட்டல் தளங்கள் மற்றும் செயலிகள்.',
        si: 'ව්‍යාපාරික වෙබ් අඩවි සහ හෝටල් අඩවි.',
      },
      icon: 'Globe',
      sortOrder: 1,
      enabled: true,
    },
    {
      id: 'cat_wedding',
      parentId: null,
      moduleScope: 'services',
      slug: 'wedding-studio',
      name: { en: 'Wedding Studio', ta: 'திருமண ஸ்டுடியோ', si: 'මංගල මැදිරිය' },
      description: {
        en: 'Couple websites and trilingual digital wedding invitations.',
        ta: 'தம்பதி தளங்கள் மற்றும் டிஜிட்டல் திருமண அழைப்பிதழ்கள்.',
        si: 'මංගල වෙබ් අඩවි සහ ඩිජිටල් ආරාධනා.',
      },
      icon: 'Sparkles',
      sortOrder: 2,
      enabled: true,
    },
    {
      id: 'cat_brand_qr',
      parentId: null,
      moduleScope: 'services',
      slug: 'qr-creative',
      name: { en: 'QR & Creative', ta: 'QR & வடிவமைப்பு', si: 'QR සහ නිර්මාණ' },
      description: {
        en: 'QR visiting cards, logos, menus, and social branding.',
        ta: 'QR கார்டுகள், லோகோ மற்றும் மெனு வடிவமைப்பு.',
        si: 'QR කාඩ්පත්, ලාංඡන සහ මෙනු නිර්මාණ.',
      },
      icon: 'QrCode',
      sortOrder: 3,
      enabled: true,
    },
  ];

  const domainItems: DomainItem[] = [
    // 6 Service Divisions
    {
      id: 'svc_business',
      itemType: 'service',
      categoryId: 'cat_web',
      title: { en: 'Business Website Studio', ta: 'வணிக இணையதள ஸ்டுடியோ', si: 'ව්‍යාපාරික වෙබ් අඩවි මැදිරිය' },
      subtitle: {
        en: 'Hotels, restaurants, shops, salons, tuition & tour websites.',
        ta: 'ஹோட்டல்கள், உணவகங்கள், கடைகள், சலூன்கள் மற்றும் கல்வி நிறுவன இணையதளங்கள்.',
        si: 'හෝටල්, ආපනශාලා, වෙළඳසැල්, රූපලාවන්‍යාගාර සහ සංචාරක වෙබ් අඩවි.',
      },
      description: {
        en: 'Websites for businesses that need a professional online presence.',
        ta: 'தொழில்முறை ஆன்லைன் அடையாளம் தேவைப்படும் வணிகங்களுக்கான இணையதளங்கள்.',
        si: 'වෘත්තීය අන්තර්ජාල පෙනුමක් අවශ්‍ය ව්‍යාපාර සඳහා.',
      },
      badge: '01',
      consentVerified: true,
      visible: true,
      sortOrder: 1,
      meta: {
        serviceKey: 'business',
        included: [
          'Business / company website',
          'Hotel, bungalow & guest-house',
          'Restaurant & café website',
          'Shop & retail catalogue',
          'Salon & beauty website',
          'Education & tuition',
          'Travel, taxi & tour',
          'Landing page & portfolio',
          'Website redesign',
        ],
        deliverables: [
          'Home / About / Services / Gallery / Contact pages',
          'WhatsApp or enquiry CTA',
          'Map & social links when supplied',
          'Basic on-page SEO & mobile responsiveness',
          'Optional menu, catalogue, booking or admin module',
        ],
        note: 'Final pages, booking integrations, copywriting, photography, domain and hosting depend on the quotation.',
      },
    },
    {
      id: 'svc_weddingWeb',
      itemType: 'service',
      categoryId: 'cat_wedding',
      title: { en: 'Wedding Website Studio', ta: 'திருமண இணையதள ஸ்டுடியோ', si: 'මංගල වෙබ් අඩවි මැදිරිය' },
      subtitle: {
        en: 'Couple sites with schedule, countdown, RSVP, map & QR sharing.',
        ta: 'நிகழ்ச்சி நிரல், கவுண்ட்டவுன், RSVP, வரைபடம் மற்றும் QR பகிர்வுடன் தம்பதி தளம்.',
        si: 'කාලසටහන, countdown, RSVP, සිතියම් සහ QR බෙදාගැනීම.',
      },
      description: {
        en: 'A shareable online wedding experience for couples and guests.',
        ta: 'தம்பதியர் மற்றும் விருந்தினர்களுக்கான பகிரக்கூடிய திருமண இணைய அனுபவம்.',
        si: 'යුවළ සහ ආරාධිතයන් සඳහා බෙදාගත හැකි මංගල වෙබ් අත්දැකීමක්.',
      },
      badge: '02',
      consentVerified: true,
      visible: true,
      sortOrder: 2,
      meta: {
        serviceKey: 'weddingWeb',
        included: [
          'Couple wedding website',
          'Event schedule & venue info',
          'Countdown & photo gallery',
          'RSVP or guest enquiry form',
          'Map & directions link',
          'Multilingual wedding info',
          'QR-based sharing',
        ],
        deliverables: [
          'Couple names & approved photos',
          'Wedding date, venue & schedule',
          'Mobile-first guest experience',
          'Shareable URL & QR output',
          'Optional RSVP data handling',
        ],
        note: 'Do not publish couple photos or personal event details without explicit customer permission.',
      },
    },
    {
      id: 'svc_weddingCard',
      itemType: 'service',
      categoryId: 'cat_wedding',
      title: { en: 'Digital Wedding Card Studio', ta: 'டிஜிட்டல் திருமண அழைப்பிதழ் ஸ்டுடியோ', si: 'ඩිජිටල් මංගල කාඩ්පත් මැදිරිය' },
      subtitle: {
        en: 'Static, animated, scroll-story & video invites in EN / TA / SI.',
        ta: 'தமிழ், English, සිංහල மொழிகளில் நிலையான, அனிமேஷன் மற்றும் வீடியோ அழைப்பிதழ்கள்.',
        si: 'සිංහල, දෙමළ සහ ඉංග්‍රීසි භාෂාවෙන් static, animated හා වීඩියෝ ආරාධනා.',
      },
      description: {
        en: 'Digital invitations designed to feel personal, elegant and easy to share.',
        ta: 'நேர்த்தியான மற்றும் எளிதில் பகிரக்கூடிய டிஜிட்டல் அழைப்பிதழ்கள்.',
        si: 'පහසුවෙන් බෙදාගත හැකි අලංකාර ඩිජිටල් ආරාධනා.',
      },
      badge: '03',
      consentVerified: true,
      visible: true,
      sortOrder: 3,
      meta: {
        serviceKey: 'weddingCard',
        included: [
          'Static digital invitation',
          'Animated invitation',
          'Scroll-story invitation',
          'Cinematic / video invitation',
          'Tamil, English & Sinhala versions',
          'Photo-led or floral themes',
          'QR & shareable link',
        ],
        deliverables: [
          'Approved invitation wording',
          'Names, date, time & venue',
          'Original design artwork',
          'Phone-friendly viewing',
          'Export/share format agreed in quotation',
        ],
        note: 'Animation complexity, revisions, video length and custom illustrations affect final price.',
      },
    },
    {
      id: 'svc_qrIdentity',
      itemType: 'service',
      categoryId: 'cat_brand_qr',
      title: { en: 'Digital Identity & QR Studio', ta: 'டிஜிட்டல் அடையாளம் & QR ஸ்டுடியோ', si: 'ඩිජිටල් අනන්‍යතා සහ QR මැදිරිය' },
      subtitle: {
        en: 'QR business cards, link hubs, event & profile landing pages.',
        ta: 'QR விசிட்டிங் கார்டுகள், இணைப்பு மையம் மற்றும் நிகழ்வு பக்கங்கள்.',
        si: 'QR ව්‍යාපාරික කාඩ්පත්, සබැඳි පිටු සහ උත්සව QR පිටු.',
      },
      description: {
        en: 'A compact digital identity that can be opened and shared from a QR code.',
        ta: 'QR குறியீடு மூலம் உடனடியாகத் திறந்து பகிரக்கூடிய டிஜிட்டல் அடையாளம்.',
        si: 'QR කේතයකින් ක්ෂණිකව විවෘත කළ හැකි ඩිජිටල් අනන්‍යතාව.',
      },
      badge: '04',
      consentVerified: true,
      visible: true,
      sortOrder: 4,
      meta: {
        serviceKey: 'qrIdentity',
        included: [
          'QR digital business card',
          'Digital visiting card',
          'Personal portfolio page',
          'Business profile landing page',
          'Campaign or event QR page',
          'Contact & social link hub',
        ],
        deliverables: [
          'Name, title, contact & brand details',
          'QR points to approved live destination',
          'Readable short URL alongside QR',
          'Final QR scan test from another device',
        ],
        note: 'QR code points to a destination URL. If the destination URL changes, the QR code may need replacement.',
      },
    },
    {
      id: 'svc_creative',
      itemType: 'service',
      categoryId: 'cat_brand_qr',
      title: { en: 'Creative Design Studio', ta: 'படைப்பாற்றல் வடிவமைப்பு ஸ்டுடியோ', si: 'නිර්මාණශීලී සැලසුම් මැදිරිය' },
      subtitle: {
        en: 'Logos, posters, social media posts, digital menus & artwork.',
        ta: 'லோகோ, போஸ்டர்கள், சமூக ஊடக பதிவுகள் மற்றும் டிஜிட்டல் மெனுக்கள்.',
        si: 'ලාංඡන (Logo), පෝස්ටර්, සමාජ මාධ්‍ය නිර්මාණ සහ ඩිජිටල් මෙනු.',
      },
      description: {
        en: 'Visual design that keeps a brand consistent across digital touchpoints.',
        ta: 'அனைத்து டிஜிட்டல் தளங்களிலும் பிராண்ட் ஒற்றுமையைக் காக்கும் வடிவமைப்பு.',
        si: 'සෑම ඩිජිටල් තලයකම සන්නාම ඒකාකාරිත්වය රකින නිර්මාණ.',
      },
      badge: '05',
      consentVerified: true,
      visible: true,
      sortOrder: 5,
      meta: {
        serviceKey: 'creative',
        included: [
          'Logo & brand identity',
          'Poster & advertising design',
          'Social media post & story',
          'Restaurant menu & price list',
          'Banner & promo artwork',
          'Invitation & event graphics',
          'Custom illustrations',
        ],
        deliverables: [
          'Brand brief & target audience',
          'Approved dimensions & export formats',
          'Original editable master where agreed',
          'Usage rights & delivery terms clarified',
        ],
        note: 'Print production, paid fonts, stock licenses and source-file handover must be listed separately.',
      },
    },
    {
      id: 'svc_advanced',
      itemType: 'service',
      categoryId: 'cat_web',
      title: { en: 'Advanced Digital Solutions', ta: 'மேம்பட்ட டிஜிட்டல் தீர்வுகள்', si: 'උසස් ඩිජිටල් විසඳුම්' },
      subtitle: {
        en: 'Booking systems, admin dashboards, catalogues & custom web apps.',
        ta: 'முன்பதிவு அமைப்புகள், நிர்வாக டாஷ்போர்டுகள் மற்றும் தனிப்பயன் வெப் செயலிகள்.',
        si: 'වෙන්කරවා ගැනීමේ පද්ධති, පාලන පුවරු සහ අභිරුචි වෙබ් යෙදුම්.',
      },
      description: {
        en: 'More capable digital tools for businesses that need workflows beyond a brochure site.',
        ta: 'சாதாரண இணையதளத்தைத் தாண்டி தானியங்கி பணிப்பாய்வு தேவைப்படும் வணிகங்களுக்கு.',
        si: 'සාමාන්‍ය වෙබ් අඩවියකින් ඔබ්බට කාර්ය ප්‍රවාහ අවශ්‍ය ව්‍යාපාර සඳහා.',
      },
      badge: '06',
      consentVerified: true,
      visible: true,
      sortOrder: 6,
      meta: {
        serviceKey: 'advanced',
        included: [
          'Booking & enquiry systems',
          'Admin dashboards',
          'Product & service catalogues',
          'Custom web applications',
          'Business automation integrations',
          'Customer enquiry tracking',
          'Maintenance & monitoring',
        ],
        deliverables: [
          'Requirements & workflow mapping',
          'Role & permission plan',
          'Data model & backup strategy',
          'Testing & handover documentation',
        ],
        note: 'Third-party APIs, payment gateways, messaging costs, databases and recurring subscriptions require separate approval.',
      },
    },

    // 4 Portfolio References
    {
      id: 'port_1',
      itemType: 'portfolio',
      title: { en: 'AAC Web Demo', ta: 'AAC Web Demo', si: 'AAC Web Demo' },
      subtitle: { en: 'Business Showcase · QR 1', ta: 'வணிக டெமோ · QR 1', si: 'ව්‍යාපාරික ආදර්ශනය · QR 1' },
      description: {
        en: 'Interactive web architecture demo linked directly from QR 1 (WD mark).',
        ta: 'QR 1 (WD முத்திரை) உடன் இணைக்கப்பட்ட இணைய வடிவமைப்பு மாதிரி.',
        si: 'QR 1 (WD ලකුණ) හරහා සම්බන්ධ වන අන්තර්ක්‍රියාකාරී වෙබ් ආදර්ශනය.',
      },
      badge: 'Concept Demo · QR 1',
      url: 'https://aacwebdemo.netlify.app/',
      consentVerified: true,
      visible: true,
      sortOrder: 1,
      meta: { statusLabel: 'Concept Demo' },
    },
    {
      id: 'port_2',
      itemType: 'portfolio',
      title: { en: 'AAC Main Website', ta: 'AAC Main Website', si: 'AAC Main Website' },
      subtitle: { en: 'Studio Identity · Portfolio', ta: 'ஸ்டுடியோ தளம் · போர்ட்ஃபோலியோ', si: 'මැදිරි වෙබ් අඩවිය · නිර්මාණ' },
      description: {
        en: 'Existing AAC Royal Art Creation web destination under portfolio audit.',
        ta: 'AAC Royal Art Creation-இன் தற்போதைய இணையதள முகவரி.',
        si: 'AAC Royal Art Creation හි දැනට පවතින වෙබ් අඩවිය.',
      },
      badge: 'Existing AAC Site · Portfolio',
      url: 'https://aacroyalartcreation1.netlify.app/',
      consentVerified: true,
      visible: true,
      sortOrder: 2,
      meta: { statusLabel: 'Existing AAC Site' },
    },
    {
      id: 'port_3',
      itemType: 'portfolio',
      title: { en: 'PC Master Kit 2026', ta: 'PC Master Kit 2026', si: 'PC Master Kit 2026' },
      subtitle: { en: 'Edge Experience · QR 3', ta: 'நவீன அனுபவம் · QR 3', si: 'නවීන අත්දැකීම · QR 3' },
      description: {
        en: 'Interactive edge-hosted experience linked to QR 3 (AAC Crown mark).',
        ta: 'QR 3 (AAC கிரீட முத்திரை) உடன் இணைக்கப்பட்ட ஊடாடும் இணைய அனுபவம்.',
        si: 'QR 3 (AAC ඔටුනු ලකුණ) සමඟ සම්බන්ධ වූ අන්තර්ක්‍රියාකාරී අත්දැකීම.',
      },
      badge: 'Concept Demo · QR 3',
      url: 'https://aacebook.ronaldoanojan484.workers.dev/?v=2026',
      consentVerified: true,
      visible: true,
      sortOrder: 3,
      meta: { statusLabel: 'Concept Demo' },
    },
    {
      id: 'port_4',
      itemType: 'portfolio',
      title: {
        en: 'Hospitality & Bungalow Reference',
        ta: 'Hospitality & Bungalow Reference',
        si: 'Hospitality & Bungalow Reference',
      },
      subtitle: {
        en: 'Hospitality Concept · Reference',
        ta: 'விருந்தோம்பல் மாதிரி · குறிப்பு',
        si: 'ආගන්තුක සත්කාර ආදර්ශනය · යොමුව',
      },
      description: {
        en: 'Bungalow & estate showcase layout prototype (subject to property permission review).',
        ta: 'பங்களா மற்றும் விடுதி வடிவமைப்பு முன்மாதிரி (சொத்து உரிமையாளர் அனுமதிக்கு உட்பட்டது).',
        si: 'බංගලා සහ නිවාඩු නිකේතන වෙබ් සැලසුම් ආදර්ශනය (අවසර සමාලෝචනයට යටත්ය).',
      },
      badge: 'Design Reference · Hospitality',
      url: 'https://binoya-bungalow-site.vercel.app/',
      consentVerified: false,
      visible: true,
      sortOrder: 4,
      meta: { statusLabel: 'Design Reference' },
    },

    // 10 LKR Pricing Tiers
    ...[
      { nameEn: 'Basic business website', nameTa: 'அடிப்படை வணிக தளம்', nameSi: 'මූලික ව්‍යාපාරික වෙබ් අඩවිය', price: 'LKR 15,000+', cat: 'Business Website Studio', budget: 'LKR 10,000 – 25,000', featured: false },
      { nameEn: 'Professional website', nameTa: 'தொழில்முறை இணையதளம்', nameSi: 'වෘත්තීය වෙබ් අඩවිය', price: 'LKR 25,000–30,000+', cat: 'Business Website Studio', budget: 'LKR 25,000 – 45,000', featured: false },
      { nameEn: 'Premium 3D website', nameTa: 'பிரீமியம் 3D இணையதளம்', nameSi: 'ප්‍රිමියම් 3D වෙබ් අඩවිය', price: 'LKR 45,000+', cat: 'Advanced Digital Solutions', budget: 'LKR 45,000+', featured: false },
      { nameEn: 'Digital wedding card', nameTa: 'டிஜிட்டல் திருமண கார்டு', nameSi: 'ඩිජිටල් මංගල කාඩ්පත', price: 'LKR 3,000+', cat: 'Digital Wedding Card Studio', budget: 'LKR 2,500 – 10,000', featured: false },
      { nameEn: 'Premium animated card', nameTa: 'அனிமேஷன் திருமண கார்டு', nameSi: 'සජීවීකරණ මංගල කාඩ්පත', price: 'LKR 5,000+', cat: 'Digital Wedding Card Studio', budget: 'LKR 2,500 – 10,000', featured: false },
      { nameEn: 'Wedding website', nameTa: 'திருமண இணையதளம்', nameSi: 'මංගල වෙබ් අඩවිය', price: 'LKR 10,000+', cat: 'Wedding Website Studio', budget: 'LKR 10,000 – 25,000', featured: false },
      { nameEn: 'Wedding website + card', nameTa: 'திருமண தளம் + கார்டு', nameSi: 'මංගල වෙබ් + කාඩ්පත', price: 'LKR 15,000+', cat: 'Wedding Website + Card', budget: 'LKR 10,000 – 25,000', featured: true },
      { nameEn: 'QR digital business card', nameTa: 'QR டிஜிட்டல் கார்டு', nameSi: 'QR ඩිජිටල් ව්‍යාපාරික කාඩ්', price: 'LKR 2,500+', cat: 'Digital Identity & QR Studio', budget: 'LKR 2,500 – 10,000', featured: false },
      { nameEn: 'Digital menu', nameTa: 'டிஜிட்டல் மெனு', nameSi: 'ඩිජිටල් මෙනුව', price: 'LKR 5,000+', cat: 'Creative Design Studio', budget: 'LKR 2,500 – 10,000', featured: false },
      { nameEn: 'Logo / branding', nameTa: 'லோகோ / பிராண்டிங்', nameSi: 'ලාංඡන / සන්නාමකරණය', price: 'LKR 3,000+', cat: 'Creative Design Studio', budget: 'LKR 2,500 – 10,000', featured: false },
    ].map((tier, idx) => ({
      id: `price_${idx + 1}`,
      itemType: 'pricing' as const,
      title: { en: tier.nameEn, ta: tier.nameTa, si: tier.nameSi },
      subtitle: { en: tier.cat, ta: tier.cat, si: tier.cat },
      description: { en: tier.budget, ta: tier.budget, si: tier.budget },
      priceLkr: tier.price,
      badge: tier.featured ? 'Featured' : '',
      consentVerified: true,
      visible: true,
      sortOrder: idx + 1,
      meta: { serviceCategory: tier.cat, budgetOption: tier.budget, featured: tier.featured },
    })),

    // 3 QR Register Items
    {
      id: 'qr_1',
      itemType: 'qr',
      title: { en: 'QR 1 — WD Mark', ta: 'QR 1 — WD முத்திரை', si: 'QR 1 — WD ලකුණ' },
      subtitle: { en: 'WD', ta: 'WD', si: 'WD' },
      description: {
        en: 'Decoded & HTTPS active. Test on Wi-Fi and mobile data before print.',
        ta: 'இணைப்பு உறுதி செய்யப்பட்டது. அச்சிடும் முன் Wi-Fi மற்றும் மொபைல் டேட்டாவில் சோதிக்கவும்.',
        si: 'සබැඳිය තහවුරුයි. මුද්‍රණයට පෙර Wi-Fi සහ mobile data මත පරීක්ෂා කරන්න.',
      },
      url: 'https://aacwebdemo.netlify.app/',
      consentVerified: true,
      visible: true,
      sortOrder: 1,
      meta: { crown: false },
    },
    {
      id: 'qr_2',
      itemType: 'qr',
      title: { en: 'QR 2 — AAC Mark', ta: 'QR 2 — AAC முத்திரை', si: 'QR 2 — AAC ලකුණ' },
      subtitle: { en: 'AAC', ta: 'AAC', si: 'AAC' },
      description: {
        en: 'Could not decode in source book run; requires re-scan & re-generation before public use.',
        ta: 'முந்தைய சோதனையில் டிகோட் ஆகவில்லை; பயன்பாட்டிற்கு முன் மறு-ஸ்கேன் தேவை.',
        si: 'මුල් පරීක්ෂණයේදී කියවීමට නොහැකි විය; නැවත ස්කෑන් කර තහවුරු කිරීම අවශ්‍යයි.',
      },
      url: '',
      consentVerified: true,
      visible: true,
      sortOrder: 2,
      meta: { crown: false, pendingText: { en: 'Destination verification pending', ta: 'முகவரி சரிபார்ப்பு நிலுவையில்', si: 'සත්‍යාපනය අපේක්ෂිතයි' } },
    },
    {
      id: 'qr_3',
      itemType: 'qr',
      title: { en: 'QR 3 — AAC Crown Mark', ta: 'QR 3 — AAC கிரீட முத்திரை', si: 'QR 3 — AAC ඔටුනු ලකුණ' },
      subtitle: { en: 'AAC ♛', ta: 'AAC ♛', si: 'AAC ♛' },
      description: {
        en: 'Decoded destination confirmed. Maintain quiet zone & readable URL beside print.',
        ta: 'முகவரி உறுதி செய்யப்பட்டது. QR சுற்றி அமைதிப் பகுதி மற்றும் URL அச்சிடவும்.',
        si: 'ගමනාන්තය තහවුරුයි. මුද්‍රණයේදී quiet zone සහ URL පැහැදිලිව තබන්න.',
      },
      url: 'https://aacebook.ronaldoanojan484.workers.dev/?v=2026',
      consentVerified: true,
      visible: true,
      sortOrder: 3,
      meta: { crown: true },
    },

    // 4 FAQs
    {
      id: 'faq_1',
      itemType: 'faq',
      title: {
        en: 'Are domain and hosting included in starting prices?',
        ta: 'டொமைன் மற்றும் ஹோஸ்டிங் ஆரம்ப விலையில் சேருமா?',
        si: 'ආරම්භක මිලට Domain සහ Hosting ඇතුළත්ද?',
      },
      subtitle: { en: 'Pricing', ta: 'விலை', si: 'මිල' },
      description: {
        en: 'Domain registration, hosting plans, third-party APIs, and recurring subscriptions depend on the agreed quotation and are listed transparently under exclusions/recurring charges.',
        ta: 'டொமைன், ஹோஸ்டிங் மற்றும் மூன்றாம் தரப்பு சேவைகள் திட்டத்தின் இறுதி விலைப்பட்டியலில் தெளிவாகத் தனித்தனியாகக் குறிப்பிடப்படும்.',
        si: 'Domain, Hosting සහ තෙවන පාර්ශවීය සේවා ගාස්තු අවසන් මිල ගණන් පත්‍රයේ වෙනම පැහැදිලිව සඳහන් කෙරේ.',
      },
      consentVerified: true,
      visible: true,
      sortOrder: 1,
      meta: {},
    },
    {
      id: 'faq_2',
      itemType: 'faq',
      title: {
        en: 'Does submitting an enquiry confirm a booking?',
        ta: 'விசாரணை அனுப்பினால் முன்பதிவு உறுதியாகிவிடுமா?',
        si: 'විමසීමක් යැවීමෙන් වෙන්කිරීමක් තහවුරු වේද?',
      },
      subtitle: { en: 'Process', ta: 'செயல்முறை', si: 'ක්‍රියාවලිය' },
      description: {
        en: 'No. Submitting an enquiry starts the requirements review. An order is confirmed only after custom quotation approval and agreed milestones.',
        ta: 'இல்லை. விசாரணை என்பது உங்கள் தேவைகளைப் புரிந்துகொள்வதற்கான முதல் படி மட்டுமே; ஒப்புதல் அளித்த பின்னரே பணி தொடங்கும்.',
        si: 'නැත. විමසීමක් යනු අවශ්‍යතා සමාලෝචනය සඳහා පළමු පියවර පමණි.',
      },
      consentVerified: true,
      visible: true,
      sortOrder: 2,
      meta: {},
    },
    {
      id: 'faq_3',
      itemType: 'faq',
      title: {
        en: 'Can you deliver websites and cards in English, Tamil & Sinhala?',
        ta: 'தமிழ், ஆங்கிலம், சிங்களம் ஆகிய மூன்று மொழிகளிலும் தருவீர்களா?',
        si: 'සිංහල, දෙමළ සහ ඉංග්‍රීසි භාෂා තුනෙන්ම ලබාගත හැකිද?',
      },
      subtitle: { en: 'Languages', ta: 'மொழிகள்', si: 'භාෂා' },
      description: {
        en: 'Yes. All three languages are supported natively with clean Unicode fonts and layout testing for mobile screens.',
        ta: 'ஆம். மூன்று மொழிகளும் சரியான Unicode எழுத்துருக்களுடன் மொபைல் திரைகளுக்கு ஏற்ப உருவாக்கப்படும்.',
        si: 'ඔව්. ජංගම දුරකථන සඳහා නිවැරදි Unicode අකුරු සමඟ භාෂා තුනම සහාය දක්වයි.',
      },
      consentVerified: true,
      visible: true,
      sortOrder: 3,
      meta: {},
    },
    {
      id: 'faq_4',
      itemType: 'faq',
      title: {
        en: 'How are couple photos and business assets handled?',
        ta: 'தம்பதியர் புகைப்படங்கள் மற்றும் நிறுவன விவரங்கள் எவ்வாறு கையாளப்படும்?',
        si: 'පාරිභෝගික ඡායාරූප සහ විස්තර ආරක්ෂා වන්නේ කෙසේද?',
      },
      subtitle: { en: 'Privacy', ta: 'தனியுரிமை', si: 'පෞද්ගලිකත්වය' },
      description: {
        en: 'Customer photos, logos, and property details are published only after written/explicit customer permission.',
        ta: 'வாடிக்கையாளரின் நேரடி அனுமதி இல்லாமல் எந்தவொரு புகைப்படமும் அல்லது தனிப்பட்ட விவரமும் வெளியிடப்படாது.',
        si: 'පාරිභෝගිකයාගේ පැහැදිලි අවසරයකින් තොරව කිසිදු ඡායාරූපයක් හෝ පෞද්ගලික තොරතුරක් පළ නොකෙරේ.',
      },
      consentVerified: true,
      visible: true,
      sortOrder: 4,
      meta: {},
    },
  ];

  const initialForms: FormConfig[] = [
    {
      id: 'form_quotation',
      name: 'Primary Quotation Enquiry',
      title: {
        en: 'Tell us what you are building.',
        ta: 'உங்கள் தேவையைப் பற்றி கூறுங்கள்.',
        si: 'ඔබ ගොඩනඟන්නට යන දේ ගැන කියන්න.',
      },
      submitLabel: {
        en: 'Submit Enquiry',
        ta: 'விசாரணையை அனுப்புக',
        si: 'විමසීම යවන්න',
      },
      consentText: {
        en: 'I consent to AAC Royal Art Creation contacting me regarding this enquiry.',
        ta: 'இந்த விசாரணை தொடர்பாக AAC Royal Art Creation என்னைத் தொடர்பு கொள்ள சம்மதிக்கிறேன்.',
        si: 'මෙම විමසීම සම්බන්ධයෙන් AAC Royal Art Creation මා හා සම්බන්ධ වීමට එකඟ වෙමි.',
      },
      disclaimerText: {
        en: 'Important: Sending an enquiry does not confirm an order, booking, payment, or delivery date. Final timeline and quotation are confirmed separately after review.',
        ta: 'முக்கியம்: விசாரணை அனுப்புவது ஆர்டர், முன்பதிவு, கட்டணம் அல்லது விநியோக தேதியை உறுதி செய்யாது.',
        si: 'වැදගත්: විමසීමක් යැවීමෙන් ඇණවුමක්, වෙන්කිරීමක්, ගෙවීමක් හෝ බෙදාහැරීමේ දිනයක් තහවුරු නොවේ.',
      },
      enabledFields: [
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
      ],
    },
  ];

  const initialSite: SiteConfig = {
    id: 'site_aac_royal',
    name: 'AAC Royal Art Creation',
    tagline: {
      en: 'Premium Digital Experiences. Affordable Business Solutions. Reliable Long-Term Support.',
      ta: 'பிரீமியம் டிஜிட்டல் அனுபவங்கள். மலிவு விலை வணிக தீர்வுகள். நம்பகமான நீண்டகால ஆதரவு.',
      si: 'ප්‍රිමියම් ඩිජිටල් අත්දැකීම්. දැරිය හැකි ව්‍යාපාරික විසඳුම්. විශ්වාසනීය දිගුකාලීන සහාය.',
    },
    status: 'live',
    maintenanceMessage: {
      en: 'We are refining our digital showcase. Please check back shortly.',
      ta: 'எங்கள் தளம் புதுப்பிக்கப்படுகிறது. சிறிது நேரத்தில் மீண்டும் பார்க்கவும்.',
      si: 'අපගේ වෙබ් අඩවිය යාවත්කාලීන වෙමින් පවතී.',
    },
    activeArchetype: 'aac_studio',
    enabledModules: [
      'services',
      'portfolio',
      'wedding',
      'pricing',
      'qr',
      'faq',
      'quotation_form',
    ],
    defaultLang: 'en',
    enabledLanguages: { en: true, ta: true, si: true },
    contactEmail: 'hello@aacroyalart.com',
    contactPhone: '+94 7X XXX XXXX',
  };

  const initialTheme: ThemeSettings = {
    mode: 'light',
    tokens: {
      background: '#ffffff',
      foreground: '#111111',
      ink: '#0a0a0a',
      surface: '#f1f0ee',
      accent: '#b15f2c',
      accentFrom: '#cf8047',
      accentTo: '#97501f',
      fontDisplay: 'Onest',
      fontSizeScale: 1,
      borderRadiusPx: 24,
      shadowIntensity: 'elevated',
      glowEffects: true,
      scrollAnimations: true,
      loadingAnimation: true,
      threeDEffects: true,
    },
    header: {
      showClock: true,
      showLanguageSwitcher: true,
      sticky: false,
    },
    footer: {
      tagline: initialSite.tagline,
      copyright: '© 2026 AAC Royal Art Creation. All rights reserved.',
    },
  };

  const initialLogo: LogoSettings = {
    lightUrl: '',
    darkUrl: '',
    faviconUrl: '',
    wordmark: 'AAC Royal Art Creation',
    showStarMark: true,
    widthPx: 20,
    heightPx: 20,
    position: 'left',
    backgroundStyle: 'transparent',
  };

  const initialBackgrounds: BackgroundConfig[] = [
    {
      id: 'bg_global',
      scope: 'global',
      label: 'Global Website Canvas',
      bgType: 'color',
      value: '#ffffff',
      mobileValue: '#ffffff',
      position: 'center',
      size: 'cover',
      overlayColor: '#000000',
      overlayOpacity: 0,
      blurPx: 0,
      parallax: false,
    },
    {
      id: 'bg_hero',
      scope: 'hero',
      label: 'Hero Studio Backdrop',
      bgType: 'image',
      value: '/assets/hero-studio.jpg',
      mobileValue: '/assets/hero-studio.jpg',
      mediaId: heroMediaId,
      position: 'center',
      size: 'cover',
      overlayColor: '#ffffff',
      overlayOpacity: 0.35,
      blurPx: 0,
      parallax: true,
    },
    {
      id: 'bg_footer',
      scope: 'footer',
      label: 'Obsidian Footer Canvas',
      bgType: 'color',
      value: '#0a0a0a',
      mobileValue: '#0a0a0a',
      position: 'center',
      size: 'cover',
      overlayColor: '#cf8047',
      overlayOpacity: 0.08,
      blurPx: 0,
      parallax: false,
    },
  ];

  const initialMedia: MediaAsset[] = [
    {
      id: heroMediaId,
      type: 'image',
      title: 'AAC Architectural Studio Backdrop',
      category: 'Hero',
      url: '',
      mobileUrl: '',
      mimeType: 'image/jpeg',
      bytes: 285000,
      width: 1920,
      height: 1080,
      aspectRatio: '16:9',
      focalX: 50,
      focalY: 50,
      alt: {
        en: 'AAC Royal Art Creation studio architecture',
        ta: 'AAC Royal Art Creation ஸ்டுடியோ வடிவமைப்பு',
        si: 'AAC Royal Art Creation මැදිරි නිර්මාණය',
      },
      autoplay: false,
      muted: true,
      loop: false,
      posterUrl: '',
      currentVersion: 1,
      versions: [
        {
          version: 1,
          url: '',
          updatedAt: nowIso,
          note: 'Initial studio backdrop',
        },
      ],
    },
  ];

  const initialSeo: SeoAeoGeoConfig = {
    sitemapEnabled: true,
    robotsTxt: 'User-agent: *\nAllow: /\nDisallow: /admin\nSitemap: /sitemap.xml',
    canonicalBase: '',
    organizationName: 'AAC Royal Art Creation',
    entityType: 'ProfessionalService',
    country: 'Sri Lanka',
    city: 'Colombo',
    serviceAreas: 'Sri Lanka, Global Remote',
    languagesSpoken: 'English, Tamil, Sinhala',
    authoritativeSummary:
      'AAC Royal Art Creation crafts business websites, trilingual wedding websites, digital wedding cards, QR business identity hubs, creative branding, and custom web applications.',
    structuredDataJson: JSON.stringify(
      {
        '@context': 'https://schema.org',
        '@type': 'ProfessionalService',
        name: 'AAC Royal Art Creation',
        areaServed: 'Sri Lanka',
        availableLanguage: ['English', 'Tamil', 'Sinhala'],
      },
      null,
      2
    ),
  };

  const db: CmsDatabase = {
    site: initialSite,
    theme: initialTheme,
    logo: initialLogo,
    backgrounds: initialBackgrounds,
    media: initialMedia,
    pages: initialPages,
    categories,
    domainItems,
    forms: initialForms,
    messages: [],
    seoAeoGeo: initialSeo,
    analytics: {
      totalVisits: 1,
      pageViews: { '/': 1 },
      devices: { mobile: 0, desktop: 1, tablet: 0 },
      sources: { Direct: 1 },
      recentEvents: [],
      brokenLinks: [],
    },
    versionHistory: [],
    redoStack: [],
    backups: [],
    security: {
      pinSalt: INITIAL_PIN_SALT,
      pinHash: INITIAL_PIN_HASH,
      twoFactorEnabled: false,
      totpSecret: '',
      idleTimeoutMinutes: 30,
      staffUsers: [
        {
          id: 'usr_master',
          email: 'master@aacroyalart.com',
          role: 'master_admin',
          passwordHash: INITIAL_PIN_HASH,
          passwordSalt: INITIAL_PIN_SALT,
          isActive: true,
          createdAt: nowIso,
        },
      ],
      activeSessions: [],
      loginHistory: [],
      activityLogs: [],
      recoveryTokens: [],
    },
  };

  // Seed one protected initial restore backup
  const seedSnapshot = JSON.stringify({
    site: db.site,
    theme: db.theme,
    logo: db.logo,
    backgrounds: db.backgrounds,
    media: db.media,
    pages: db.pages,
    categories: db.categories,
    domainItems: db.domainItems,
    forms: db.forms,
    seoAeoGeo: db.seoAeoGeo,
  });
  db.backups.push({
    id: 'bkp_initial_seed',
    createdAt: nowIso,
    type: 'auto',
    scope: 'full',
    checksum: crypto.createHash('sha256').update(seedSnapshot).digest('hex').slice(0, 16),
    sizeBytes: Buffer.byteLength(seedSnapshot, 'utf8'),
    verified: true,
    protectedLastValid: true,
    snapshotJson: seedSnapshot,
  });

  return db;
}

let cachedDb: CmsDatabase | null = null;

export function getDb(): CmsDatabase {
  if (cachedDb) return cachedDb;
  ensureDirs();
  if (fs.existsSync(DB_FILE)) {
    try {
      const raw = fs.readFileSync(DB_FILE, 'utf8');
      cachedDb = JSON.parse(raw) as CmsDatabase;
      return cachedDb;
    } catch {
      // Recover cleanly with fresh initial DB if file corrupted
    }
  }
  cachedDb = createInitialDb();
  persistDb(cachedDb);
  return cachedDb;
}

export function persistDb(db: CmsDatabase): void {
  ensureDirs();
  cachedDb = db;
  const tmpFile = `${DB_FILE}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(db, null, 2), 'utf8');
  fs.renameSync(tmpFile, DB_FILE);
}

export function recordVersion(
  db: CmsDatabase,
  actor: string,
  entityType: string,
  entityId: string,
  action: string,
  summary: string,
  snapshotBefore: unknown,
  snapshotAfter: unknown
): void {
  db.versionHistory.unshift({
    id: `ver_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`,
    timestamp: new Date().toISOString(),
    actor,
    entityType,
    entityId,
    action,
    summary,
    snapshotBefore,
    snapshotAfter,
  });
  if (db.versionHistory.length > 120) {
    db.versionHistory = db.versionHistory.slice(0, 120);
  }
  db.redoStack = [];
  db.security.activityLogs.unshift({
    id: `act_${Date.now()}_${crypto.randomBytes(2).toString('hex')}`,
    timestamp: new Date().toISOString(),
    actor,
    action,
    target: summary,
  });
  if (db.security.activityLogs.length > 150) {
    db.security.activityLogs = db.security.activityLogs.slice(0, 150);
  }
}

export function toPublicSitePayload(db: CmsDatabase): PublicSitePayload {
  const publishedPages = db.pages
    .filter((p) => !p.deletedAt && p.status === 'published')
    .sort((a, b) => a.sortOrder - b.sortOrder);

  return {
    site: db.site,
    theme: db.theme,
    logo: db.logo,
    backgrounds: db.backgrounds,
    media: db.media,
    pages: publishedPages,
    categories: db.categories.filter((c) => c.enabled).sort((a, b) => a.sortOrder - b.sortOrder),
    domainItems: db.domainItems.filter((i) => i.visible).sort((a, b) => a.sortOrder - b.sortOrder),
    forms: db.forms,
    seoAeoGeo: db.seoAeoGeo,
  };
}

export function toAdminStatePayload(
  db: CmsDatabase,
  currentSessionId: string
): AdminStatePayload {
  const totalBytes = db.media.reduce((sum, item) => sum + (item.bytes || 0), 0);
  const failedAlertCount = db.security.loginHistory.filter((l) => !l.success).length;

  return {
    site: db.site,
    theme: db.theme,
    logo: db.logo,
    backgrounds: db.backgrounds,
    media: db.media,
    pages: db.pages,
    categories: db.categories,
    domainItems: db.domainItems,
    forms: db.forms,
    seoAeoGeo: db.seoAeoGeo,
    messages: db.messages,
    analytics: db.analytics,
    versionHistory: db.versionHistory,
    backups: db.backups.map(({ snapshotJson: _omitted, ...pub }) => pub),
    security: {
      twoFactorEnabled: db.security.twoFactorEnabled,
      idleTimeoutMinutes: db.security.idleTimeoutMinutes,
      staffUsers: db.security.staffUsers.map(({ passwordHash: _h, passwordSalt: _s, ...u }) => u),
      activeSessions: db.security.activeSessions.map((s) => ({
        id: s.id,
        createdAt: s.createdAt,
        lastSeenAt: s.lastSeenAt,
        expiresAt: s.expiresAt,
        userAgent: s.userAgent,
        ipMask: s.ipMask,
        current: s.id === currentSessionId,
      })),
      loginHistory: db.security.loginHistory.slice(0, 40),
      activityLogs: db.security.activityLogs.slice(0, 60),
      failedAlertCount,
    },
    storageStats: {
      mediaCount: db.media.length,
      totalBytes,
      backupCount: db.backups.length,
    },
  };
}
