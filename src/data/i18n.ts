export type LangCode = 'en' | 'ta' | 'si';

export type ServiceId =
  | 'business'
  | 'weddingWeb'
  | 'weddingCard'
  | 'qrIdentity'
  | 'creative'
  | 'advanced';

export interface ServiceDetail {
  idx: string;
  title: string;
  subtitle: string;
  included: string[];
  deliverables: string[];
  note: string;
}

export interface PricingTier {
  name: string;
  price: string;
  featured?: boolean;
  serviceCategory: string;
  budgetOption: string;
}

export interface FaqItem {
  q: string;
  a: string;
}

export interface HeroSlide {
  cap: string;
  title: string;
}

export interface LangPack {
  metaTitle: string;
  skip: string;
  loaderTagline: string;
  loading: string;
  navHome: string;
  navServices: string;
  navPortfolio: string;
  navWedding: string;
  navPricing: string;
  navAbout: string;
  navContact: string;
  menuBtn: string;
  closeBtn: string;
  heroEyebrow: string;
  heroH1: string[];
  heroSubtitle: string;
  heroBadge: string;
  ctaQuote: string;
  ctaExplore: string;
  divisionsLabel: string;
  divShort1: string;
  divShort2: string;
  divShort3: string;
  divShort4: string;
  divShort5: string;
  divShort6: string;
  statusLeft: string;
  statusCenter: string;
  statusScroll: string;
  aboutEyebrow: string;
  aboutNote: string;
  aboutHeadlineMain: string;
  aboutHeadlineSub: string;
  prin1Title: string;
  prin1Copy: string;
  prin2Title: string;
  prin2Copy: string;
  prin3Title: string;
  prin3Copy: string;
  aboutQuickLinks: string;
  btnGetQuote: string;
  btnQr: string;
  btnPricing: string;
  band1: string;
  band2: string;
  band4: string;
  servicesEyebrow: string;
  servicesHeading: string;
  servicesSub: string;
  svc1Title: string;
  svc1Short: string;
  svc2Title: string;
  svc2Short: string;
  svc3Title: string;
  svc3Short: string;
  svc4Title: string;
  svc4Short: string;
  svc5Title: string;
  svc5Short: string;
  svc6Title: string;
  svc6Short: string;
  svcIncludedLbl: string;
  svcDeliverablesLbl: string;
  svcNoteLbl: string;
  portfolioEyebrow: string;
  portfolioHeading: string;
  portfolioRule: string;
  demo1Meta: string;
  demo1Desc: string;
  demo2Meta: string;
  demo2Desc: string;
  demo3Meta: string;
  demo3Desc: string;
  demo4Meta: string;
  demo4Desc: string;
  statusConcept: string;
  statusExisting: string;
  statusReference: string;
  tagPortfolio: string;
  tagHospitality: string;
  weddingEyebrow: string;
  weddingHeading: string;
  weddingCopy: string;
  weddingPrivacy: string;
  weddingCta: string;
  wedF1Title: string;
  wedF1Copy: string;
  wedF2Title: string;
  wedF2Copy: string;
  wedF3Title: string;
  wedF3Copy: string;
  wedF4Title: string;
  wedF4Copy: string;
  pricingEyebrow: string;
  pricingHeading: string;
  pricingDisclaimer: string;
  qrEyebrow: string;
  qrHeading: string;
  qr1Title: string;
  qr1Status: string;
  qr2Title: string;
  qr2Url: string;
  qr2Status: string;
  qr3Title: string;
  qr3Status: string;
  statsEyebrow: string;
  statsHeading: string;
  stat1Label: string;
  stat2Label: string;
  stat3Label: string;
  stat4Label: string;
  faqHeading: string;
  footerHeading: string;
  footerCta: string;
  footerTagline: string;
  footerColNav: string;
  footerColDivisions: string;
  footerColSupport: string;
  legalPrivacy: string;
  legalTerms: string;
  modalEyebrow: string;
  modalTitle: string;
  fName: string;
  pName: string;
  fPhone: string;
  fEmail: string;
  fLang: string;
  fService: string;
  fEntity: string;
  pEntity: string;
  fBudget: string;
  fDate: string;
  fRef: string;
  fBrief: string;
  pBrief: string;
  fConsent: string;
  fDisclaimer: string;
  fNote: string;
  fSubmit: string;
  successTitle: string;
  successCopy: string;
  copySummary: string;
  copiedSummary: string;
  slides: HeroSlide[];
  pricing: PricingTier[];
  priceBtn: string;
  faqs: FaqItem[];
  serviceDetails: Record<ServiceId, ServiceDetail>;
  legal: {
    privacy: { title: string; body: string };
    terms: { title: string; body: string };
  };
}

export const I18N: Record<LangCode, LangPack> = {
  en: {
    metaTitle: 'AAC Royal Art Creation — Premium Digital Experiences',
    skip: 'Skip to content',
    loaderTagline: 'Premium Digital Experiences. Affordable Business Solutions.',
    loading: 'Loading',
    navHome: 'Home',
    navServices: 'Services',
    navPortfolio: 'Portfolio',
    navWedding: 'Wedding Studio',
    navPricing: 'Pricing',
    navAbout: 'About',
    navContact: 'Contact',
    menuBtn: 'Menu',
    closeBtn: 'Close',
    heroEyebrow: 'AAC Royal Art Creation',
    heroH1: ['We create digital', 'experiences that help', 'your ideas grow.'],
    heroSubtitle:
      'Websites, wedding experiences, digital identity, creative design and custom solutions — built around your goals and budget.',
    heroBadge: '6 Divisions · English, Tamil & Sinhala · Sri Lanka',
    ctaQuote: 'Request Quotation',
    ctaExplore: 'Explore Services',
    divisionsLabel: 'Six Studio Divisions',
    divShort1: 'Business Web',
    divShort2: 'Wedding Web',
    divShort3: 'Wedding Cards',
    divShort4: 'QR Identity',
    divShort5: 'Creative Design',
    divShort6: 'Digital Apps',
    statusLeft: 'Mobile-first · Performance-conscious',
    statusCenter: 'English · தமிழ் · සිංහල',
    statusScroll: 'Scroll to explore',
    aboutEyebrow: 'Studio Approach',
    aboutNote:
      'One destination to inspect services, demos, starting prices & request a tailored quote.',
    aboutHeadlineMain: 'Premium Digital Experiences.',
    aboutHeadlineSub:
      ' Affordable Business Solutions. Reliable Long-Term Support — built clearly in English, Tamil & Sinhala.',
    prin1Title: 'Clear Scope',
    prin1Copy: 'Transparent inclusions, exclusions & milestone quotes before coding begins.',
    prin2Title: 'Mobile-First Craft',
    prin2Copy: 'Tested for Android & iOS readability with fast, purposeful motion.',
    prin3Title: 'Long-Term Care',
    prin3Copy: 'Reliable post-launch support, QR testing, and clean asset governance.',
    aboutQuickLinks: 'Quick Actions',
    btnGetQuote: 'Get Quote',
    btnQr: 'QR Links',
    btnPricing: 'Starting Prices',
    band1: 'Design',
    band2: 'Royal',
    band4: 'Grow',
    servicesEyebrow: 'Six Service Divisions',
    servicesHeading: 'What AAC crafts for you',
    servicesSub: 'Tap any division to inspect included services, deliverables & scope notes.',
    svc1Title: 'Business Website Studio',
    svc1Short: 'Hotels, restaurants, shops, salons, tuition & tour websites.',
    svc2Title: 'Wedding Website Studio',
    svc2Short: 'Couple sites with schedule, countdown, RSVP, map & QR sharing.',
    svc3Title: 'Digital Wedding Card Studio',
    svc3Short: 'Static, animated, scroll-story & video invites in EN / TA / SI.',
    svc4Title: 'Digital Identity & QR Studio',
    svc4Short: 'QR business cards, link hubs, event & profile landing pages.',
    svc5Title: 'Creative Design Studio',
    svc5Short: 'Logos, posters, social media posts, digital menus & artwork.',
    svc6Title: 'Advanced Digital Solutions',
    svc6Short: 'Booking systems, admin dashboards, catalogues & custom web apps.',
    svcIncludedLbl: 'Services included in this division',
    svcDeliverablesLbl: 'Typical deliverables (confirmed per project)',
    svcNoteLbl: 'Scope Note',
    portfolioEyebrow: 'Portfolio & Demo Register',
    portfolioHeading: 'Selected Demos & References',
    portfolioRule:
      'Explicit status rule: Live Project is used only for approved client work; Concept Demo for illustrative builds; Design Reference for visual exploration.',
    demo1Meta: 'Business Showcase · QR 1',
    demo1Desc: 'Interactive web architecture demo linked directly from QR 1 (WD mark).',
    demo2Meta: 'Studio Identity · Portfolio',
    demo2Desc: 'Existing AAC Royal Art Creation web destination under portfolio audit.',
    demo3Meta: 'Edge Experience · QR 3',
    demo3Desc: 'Interactive edge-hosted experience linked to QR 3 (AAC Crown mark).',
    demo4Meta: 'Hospitality Concept · Reference',
    demo4Desc:
      'Bungalow & estate showcase layout prototype (subject to property permission review).',
    statusConcept: 'Concept Demo',
    statusExisting: 'Existing AAC Site',
    statusReference: 'Design Reference',
    tagPortfolio: 'Portfolio',
    tagHospitality: 'Hospitality',
    weddingEyebrow: 'Featured Studio',
    weddingHeading: 'Wedding Websites & Digital Wedding Cards',
    weddingCopy:
      'Personal, elegant, mobile-first wedding experiences designed to share seamlessly via WhatsApp, QR code, and custom URLs in English, Tamil & Sinhala.',
    weddingPrivacy:
      'Privacy rule: Couple photos and personal event details are published only with explicit customer permission.',
    weddingCta: 'Plan Your Wedding Invite',
    wedF1Title: 'Couple Websites',
    wedF1Copy: 'Event schedule, live countdown, photo gallery, Google Maps directions & RSVP form.',
    wedF2Title: 'Digital Invitations',
    wedF2Copy: 'Static, animated, scroll-story & cinematic video cards tailored for phone viewing.',
    wedF3Title: '3-Language Editions',
    wedF3Copy: 'Authentic Tamil, Sinhala & English wording with floral or photo-led themes.',
    wedF4Title: 'QR & Print Ready',
    wedF4Copy: 'Verified QR code output paired with short shareable guest links.',
    pricingEyebrow: 'Pricing Framework — Proposed Starting Guide',
    pricingHeading: 'Transparent Starting Ranges (LKR)',
    pricingDisclaimer:
      'Note: Prices shown are planning placeholders, not final quotations. Final cost depends on page count, features, integrations, content, revisions, domain/hosting, licensed assets, and support. Every quotation clearly lists inclusions, exclusions, payment milestones, and recurring charges.',
    qrEyebrow: 'QR Register & Verification',
    qrHeading: 'Supplied QR Destinations',
    qr1Title: 'QR 1 — WD Mark',
    qr1Status: 'Decoded & HTTPS active. Test on Wi-Fi and mobile data before print.',
    qr2Title: 'QR 2 — AAC Mark',
    qr2Url: 'Destination verification pending',
    qr2Status:
      'Could not decode in source book run; requires re-scan & re-generation before public use.',
    qr3Title: 'QR 3 — AAC Crown Mark',
    qr3Status: 'Decoded destination confirmed. Maintain quiet zone & readable URL beside print.',
    statsEyebrow: 'Architecture & Standards',
    statsHeading: 'Structured workflow from brief to verified launch.',
    stat1Label: 'Specialized studio divisions',
    stat2Label: 'Languages (EN / TA / SI)',
    stat3Label: 'Transparent LKR starter tiers',
    stat4Label: 'Approval-gated delivery',
    faqHeading: 'Common Questions',
    footerHeading: 'Ready to build your digital presence?',
    footerCta: 'Request a Quotation',
    footerTagline:
      'Premium Digital Experiences. Affordable Business Solutions. Reliable Long-Term Support.',
    footerColNav: 'Navigation',
    footerColDivisions: 'Divisions',
    footerColSupport: 'Support',
    legalPrivacy: 'Privacy Notice',
    legalTerms: 'Scope Terms',
    modalEyebrow: 'Request Quotation',
    modalTitle: 'Tell us what you are building.',
    fName: 'Name *',
    pName: 'Your full name',
    fPhone: 'WhatsApp / Phone *',
    fEmail: 'Email (Optional)',
    fLang: 'Preferred Language *',
    fService: 'Service Category *',
    fEntity: 'Business / Event Name',
    pEntity: 'Company, hotel, or couple names',
    fBudget: 'Budget Range (LKR)',
    fDate: 'Target Date',
    fRef: 'Reference Link (Optional)',
    fBrief: 'Short Brief *',
    pBrief: 'Pages, languages, features, or event details.',
    fConsent: 'I consent to AAC Royal Art Creation contacting me regarding this enquiry.',
    fDisclaimer:
      'Important: Sending an enquiry does not confirm an order, booking, payment, or delivery date. Final timeline and quotation are confirmed separately after review.',
    fNote: 'Enquiry summary is prepared after submit.',
    fSubmit: 'Submit Enquiry',
    successTitle: 'Enquiry Prepared',
    successCopy:
      'Reminder: Submitting an enquiry does not confirm an order, booking, payment, or delivery date. Copy your structured brief below to share directly with AAC.',
    copySummary: 'Copy Summary',
    copiedSummary: 'Copied!',
    slides: [
      { cap: 'Business Website Studio', title: 'Hotels, shops, cafés & services.' },
      { cap: 'Wedding Studio', title: 'Multilingual sites & digital cards.' },
      { cap: 'Digital Identity & QR', title: 'Instant QR visiting cards & hubs.' },
    ],
    pricing: [
      { name: 'Basic business website', price: 'LKR 15,000+', serviceCategory: 'Business Website Studio', budgetOption: 'LKR 10,000 – 25,000' },
      { name: 'Professional website', price: 'LKR 25,000–30,000+', serviceCategory: 'Business Website Studio', budgetOption: 'LKR 25,000 – 45,000' },
      { name: 'Premium 3D website', price: 'LKR 45,000+', serviceCategory: 'Advanced Digital Solutions', budgetOption: 'LKR 45,000+' },
      { name: 'Digital wedding card', price: 'LKR 3,000+', serviceCategory: 'Digital Wedding Card Studio', budgetOption: 'LKR 2,500 – 10,000' },
      { name: 'Premium animated card', price: 'LKR 5,000+', serviceCategory: 'Digital Wedding Card Studio', budgetOption: 'LKR 2,500 – 10,000' },
      { name: 'Wedding website', price: 'LKR 10,000+', serviceCategory: 'Wedding Website Studio', budgetOption: 'LKR 10,000 – 25,000' },
      { name: 'Wedding website + card', price: 'LKR 15,000+', featured: true, serviceCategory: 'Wedding Website + Card', budgetOption: 'LKR 10,000 – 25,000' },
      { name: 'QR digital business card', price: 'LKR 2,500+', serviceCategory: 'Digital Identity & QR Studio', budgetOption: 'LKR 2,500 – 10,000' },
      { name: 'Digital menu', price: 'LKR 5,000+', serviceCategory: 'Creative Design Studio', budgetOption: 'LKR 2,500 – 10,000' },
      { name: 'Logo / branding', price: 'LKR 3,000+', serviceCategory: 'Creative Design Studio', budgetOption: 'LKR 2,500 – 10,000' },
    ],
    priceBtn: 'Select Tier',
    faqs: [
      {
        q: 'Are domain and hosting included in starting prices?',
        a: 'Domain registration, hosting plans, third-party APIs, and recurring subscriptions depend on the agreed quotation and are listed transparently under exclusions/recurring charges.',
      },
      {
        q: 'Does submitting an enquiry confirm a booking?',
        a: 'No. Submitting an enquiry starts the requirements review. An order is confirmed only after custom quotation approval and agreed milestones.',
      },
      {
        q: 'Can you deliver websites and cards in English, Tamil & Sinhala?',
        a: 'Yes. All three languages are supported natively with clean Unicode fonts and layout testing for mobile screens.',
      },
      {
        q: 'How are couple photos and business assets handled?',
        a: 'Customer photos, logos, and property details are published only after written/explicit customer permission.',
      },
    ],
    serviceDetails: {
      business: {
        idx: '01',
        title: 'Business Website Studio',
        subtitle: 'Websites for businesses that need a professional online presence.',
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
      weddingWeb: {
        idx: '02',
        title: 'Wedding Website Studio',
        subtitle: 'A shareable online wedding experience for couples and guests.',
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
      weddingCard: {
        idx: '03',
        title: 'Digital Wedding Card Studio',
        subtitle: 'Digital invitations designed to feel personal, elegant and easy to share.',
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
      qrIdentity: {
        idx: '04',
        title: 'Digital Identity & QR Studio',
        subtitle: 'A compact digital identity that can be opened and shared from a QR code.',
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
      creative: {
        idx: '05',
        title: 'Creative Design Studio',
        subtitle: 'Visual design that keeps a brand consistent across digital touchpoints.',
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
      advanced: {
        idx: '06',
        title: 'Advanced Digital Solutions',
        subtitle: 'More capable digital tools for businesses that need workflows beyond a brochure site.',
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
    legal: {
      privacy: {
        title: 'Privacy Notice',
        body: 'AAC Royal Art Creation respects visitor and client privacy. Enquiry details are collected solely to review project requirements and prepare a custom quotation. Client photography, logos, testimonials, and property details are never published without explicit authorization.',
      },
      terms: {
        title: 'Scope & Quotation Terms',
        body: 'All starter prices shown are planning placeholders in LKR. Submitting an enquiry does not constitute an order, booking, payment confirmation, or delivery commitment. Final deliverables, revisions, hosting/domain costs, and payment milestones are defined in the written project quotation.',
      },
    },
  },

  ta: {
    metaTitle: 'AAC Royal Art Creation — பிரீமியம் டிஜிட்டல் அனுபவங்கள்',
    skip: 'உள்ளடக்கத்திற்கு செல்லவும்',
    loaderTagline: 'பிரீமியம் டிஜிட்டல் அனுபவங்கள். மலிவு விலை வணிக தீர்வுகள்.',
    loading: 'ஏற்றப்படுகிறது',
    navHome: 'முகப்பு',
    navServices: 'சேவைகள்',
    navPortfolio: 'மாதிரிகள்',
    navWedding: 'திருமண ஸ்டுடியோ',
    navPricing: 'விலைகள்',
    navAbout: 'எங்களை பற்றி',
    navContact: 'தொடர்பு',
    menuBtn: 'பட்டியல்',
    closeBtn: 'மூடு',
    heroEyebrow: 'AAC Royal Art Creation',
    heroH1: ['உங்கள் யோசனைகளை', 'வளர்க்கும் டிஜிட்டல்', 'அனுபவங்கள்.'],
    heroSubtitle:
      'வணிக இணையதளங்கள், திருமண அனுபவங்கள், டிஜிட்டல் அடையாளம், படைப்பாற்றல் வடிவமைப்பு மற்றும் தனிப்பயன் தீர்வுகள் — உங்கள் இலக்குகளுக்கும் பட்ஜெட்டிற்கும் ஏற்ப.',
    heroBadge: '6 பிரிவுகள் · தமிழ், English & සිංහල · இலங்கை',
    ctaQuote: 'விலைப்பட்டியல் கோரவும்',
    ctaExplore: 'சேவைகளை பார்க்கவும்',
    divisionsLabel: 'ஆறு ஸ்டுடியோ பிரிவுகள்',
    divShort1: 'வணிக இணையதளம்',
    divShort2: 'திருமண இணையதளம்',
    divShort3: 'திருமண அழைப்பிதழ்',
    divShort4: 'QR அடையாளம்',
    divShort5: 'கிராஃபிக் வடிவமைப்பு',
    divShort6: 'டிஜிட்டல் தீர்வுகள்',
    statusLeft: 'மொபைல்-முதல் · வேகமான செயல்பாடு',
    statusCenter: 'English · தமிழ் · සිංහල',
    statusScroll: 'கீழே பார்க்கவும்',
    aboutEyebrow: 'ஸ்டுடியோ அணுகுமுறை',
    aboutNote:
      'சேவைகள், மாதிரிகள், ஆரம்ப விலைகள் மற்றும் விலைப்பட்டியல் கோரிக்கையை ஒரே இடத்தில் காணலாம்.',
    aboutHeadlineMain: 'பிரீமியம் டிஜிட்டல் அனுபவங்கள்.',
    aboutHeadlineSub:
      ' மலிவு விலை வணிக தீர்வுகள். நம்பகமான நீண்டகால ஆதரவு — தமிழ், English மற்றும் සිංහල மொழிகளில்.',
    prin1Title: 'தெளிவான திட்டம்',
    prin1Copy: 'பணி தொடங்கும் முன் சேர்க்கைகள், விலக்குகள் மற்றும் விலை விவரங்கள் தெளிவாக வழங்கப்படும்.',
    prin2Title: 'மொபைல்-முதல் வடிவமைப்பு',
    prin2Copy: 'Android மற்றும் iOS திரைகளில் தெளிவாகவும் வேகமாகவும் இயங்கும் வகையில் சோதனை செய்யப்பட்டது.',
    prin3Title: 'நீண்டகால ஆதரவு',
    prin3Copy: 'வெளியீட்டிற்குப் பிறகும் நம்பகமான பராமரிப்பு மற்றும் QR சோதனை.',
    aboutQuickLinks: 'விரைவு செயல்கள்',
    btnGetQuote: 'விலை கோருக',
    btnQr: 'QR இணைப்புகள்',
    btnPricing: 'ஆரம்ப விலைகள்',
    band1: 'வடிவமைப்பு',
    band2: 'தரம்',
    band4: 'வளர்ச்சி',
    servicesEyebrow: 'ஆறு சேவை பிரிவுகள்',
    servicesHeading: 'AAC வழங்கும் சேவைகள்',
    servicesSub: 'சேர்க்கப்பட்டுள்ள சேவைகள் மற்றும் விவரங்களை பார்க்க எந்தப் பிரிவையும் தட்டவும்.',
    svc1Title: 'வணிக இணையதள ஸ்டுடியோ',
    svc1Short: 'ஹோட்டல்கள், உணவகங்கள், கடைகள், சலூன்கள் மற்றும் கல்வி நிறுவன இணையதளங்கள்.',
    svc2Title: 'திருமண இணையதள ஸ்டுடியோ',
    svc2Short: 'நிகழ்ச்சி நிரல், கவுண்ட்டவுன், RSVP, வரைபடம் மற்றும் QR பகிர்வுடன் தம்பதி தளம்.',
    svc3Title: 'டிஜிட்டல் திருமண அழைப்பிதழ் ஸ்டுடியோ',
    svc3Short: 'தமிழ், English, සිංහල மொழிகளில் நிலையான, அனிமேஷன் மற்றும் வீடியோ அழைப்பிதழ்கள்.',
    svc4Title: 'டிஜிட்டல் அடையாளம் & QR ஸ்டுடியோ',
    svc4Short: 'QR விசிட்டிங் கார்டுகள், இணைப்பு மையம் மற்றும் நிகழ்வு பக்கங்கள்.',
    svc5Title: 'படைப்பாற்றல் வடிவமைப்பு ஸ்டுடியோ',
    svc5Short: 'லோகோ, போஸ்டர்கள், சமூக ஊடக பதிவுகள் மற்றும் டிஜிட்டல் மெனுக்கள்.',
    svc6Title: 'மேம்பட்ட டிஜிட்டல் தீர்வுகள்',
    svc6Short: 'முன்பதிவு அமைப்புகள், நிர்வாக டாஷ்போர்டுகள் மற்றும் தனிப்பயன் வெப் செயலிகள்.',
    svcIncludedLbl: 'இந்த பிரிவில் உள்ள சேவைகள்',
    svcDeliverablesLbl: 'முக்கிய வழங்கல்கள் (திட்டத்திற்கு ஏற்ப உறுதி செய்யப்படும்)',
    svcNoteLbl: 'வரம்பு குறிப்பு',
    portfolioEyebrow: 'மாதிரிகள் & டெமோ பதிவு',
    portfolioHeading: 'தேர்ந்தெடுக்கப்பட்ட மாதிரிகள்',
    portfolioRule:
      'வெளிப்படைத்தன்மை விதி: வாடிக்கையாளர் அனுமதி பெற்றவை மட்டுமே Live Project எனக் காட்டப்படும்; மாதிரிகள் Concept Demo அல்லது Design Reference எனத் தெளிவாகக் குறிக்கப்படும்.',
    demo1Meta: 'வணிக டெமோ · QR 1',
    demo1Desc: 'QR 1 (WD முத்திரை) உடன் இணைக்கப்பட்ட இணைய வடிவமைப்பு மாதிரி.',
    demo2Meta: 'ஸ்டுடியோ தளம் · போர்ட்ஃபோலியோ',
    demo2Desc: 'AAC Royal Art Creation-இன் தற்போதைய இணையதள முகவரி.',
    demo3Meta: 'நவீன அனுபவம் · QR 3',
    demo3Desc: 'QR 3 (AAC கிரீட முத்திரை) உடன் இணைக்கப்பட்ட ஊடாடும் இணைய அனுபவம்.',
    demo4Meta: 'விருந்தோம்பல் மாதிரி · குறிப்பு',
    demo4Desc: 'பங்களா மற்றும் விடுதி வடிவமைப்பு முன்மாதிரி (சொத்து உரிமையாளர் அனுமதிக்கு உட்பட்டது).',
    statusConcept: 'கருத்து மாதிரி (Demo)',
    statusExisting: 'தற்போதைய AAC தளம்',
    statusReference: 'வடிவமைப்பு குறிப்பு',
    tagPortfolio: 'போர்ட்ஃபோலியோ',
    tagHospitality: 'விருந்தோம்பல்',
    weddingEyebrow: 'சிறப்பு ஸ்டுடியோ',
    weddingHeading: 'திருமண இணையதளங்கள் & டிஜிட்டல் அழைப்பிதழ்கள்',
    weddingCopy:
      'தமிழ், English மற்றும் සිංහල மொழிகளில் WhatsApp மற்றும் QR மூலம் எளிதாகப் பகிரக்கூடிய நேர்த்தியான திருமண அனுபவங்கள்.',
    weddingPrivacy:
      'தனியுரிமை விதி: தம்பதியரின் புகைப்படங்கள் மற்றும் தனிப்பட்ட விவரங்கள் நேரடி அனுமதியின்றி வெளியிடப்படாது.',
    weddingCta: 'திருமண அழைப்பிதழ் திட்டமிடவும்',
    wedF1Title: 'தம்பதி இணையதளங்கள்',
    wedF1Copy: 'நிகழ்வு நேர அட்டவணை, கவுண்ட்டவுன், புகைப்படத் தொகுப்பு, Google Map & RSVP.',
    wedF2Title: 'டிஜிட்டல் அழைப்பிதழ்கள்',
    wedF2Copy: 'தொலைபேசியில் அழகாகத் தோன்றும் நிலையான, அனிமேஷன் & வீடியோ கார்டுகள்.',
    wedF3Title: 'மும்மொழி பதிப்புகள்',
    wedF3Copy: 'சரியான தமிழ், சிங்களம் மற்றும் ஆங்கில எழுத்துருக்களுடன் நேர்த்தியான வடிவமைப்பு.',
    wedF4Title: 'QR பகிர்வு தயார்',
    wedF4Copy: 'சரிபார்க்கப்பட்ட QR குறியீடு மற்றும் குறுகிய இணைய இணைப்பு.',
    pricingEyebrow: 'விலை கட்டமைப்பு — ஆரம்ப வழிகாட்டி',
    pricingHeading: 'ஆரம்ப விலை வரம்புகள் (LKR)',
    pricingDisclaimer:
      'குறிப்பு: இவை திட்டமிடல் ஆரம்ப விலைகள் மட்டுமே; இறுதி விலை அல்ல. பக்கங்களின் எண்ணிக்கை, வசதிகள், திருத்தங்கள், டொமைன்/ஹோஸ்டிங் மற்றும் ஆதரவைப் பொறுத்து இறுதி விலை மாறுபடும்.',
    qrEyebrow: 'QR பதிவு & சரிபார்ப்பு',
    qrHeading: 'வழங்கப்பட்ட QR முகவரிகள்',
    qr1Title: 'QR 1 — WD முத்திரை',
    qr1Status: 'இணைப்பு உறுதி செய்யப்பட்டது. அச்சிடும் முன் Wi-Fi மற்றும் மொபைல் டேட்டாவில் சோதிக்கவும்.',
    qr2Title: 'QR 2 — AAC முத்திரை',
    qr2Url: 'முகவரி சரிபார்ப்பு நிலுவையில்',
    qr2Status: 'முந்தைய சோதனையில் டிகோட் ஆகவில்லை; பயன்பாட்டிற்கு முன் மறு-ஸ்கேன் தேவை.',
    qr3Title: 'QR 3 — AAC கிரீட முத்திரை',
    qr3Status: 'முகவரி உறுதி செய்யப்பட்டது. QR சுற்றி அமைதிப் பகுதி மற்றும் URL அச்சிடவும்.',
    statsEyebrow: 'கட்டமைப்பு & தரம்',
    statsHeading: 'திட்டம் முதல் வெளியீடு வரை ஒழுங்கமைக்கப்பட்ட செயல்முறை.',
    stat1Label: 'சிறப்பு ஸ்டுடியோ பிரிவுகள்',
    stat2Label: 'மொழிகள் (EN / தமிழ் / සිංහල)',
    stat3Label: 'தெளிவான LKR ஆரம்ப நிலைகள்',
    stat4Label: 'உங்கள் ஒப்புதலுடன் வெளியீடு',
    faqHeading: 'பொதுவான கேள்விகள்',
    footerHeading: 'உங்கள் டிஜிட்டல் அடையாளத்தை உருவாக்கத் தயாரா?',
    footerCta: 'விலைப்பட்டியல் கோரவும்',
    footerTagline:
      'பிரீமியம் டிஜிட்டல் அனுபவங்கள். மலிவு விலை வணிக தீர்வுகள். நம்பகமான நீண்டகால ஆதரவு.',
    footerColNav: 'வழிசெலுத்தல்',
    footerColDivisions: 'பிரிவுகள்',
    footerColSupport: 'ஆதரவு',
    legalPrivacy: 'தனியுரிமை அறிவிப்பு',
    legalTerms: 'சேவை விதிமுறைகள்',
    modalEyebrow: 'விலைப்பட்டியல் கோரிக்கை',
    modalTitle: 'உங்கள் தேவையைப் பற்றி கூறுங்கள்.',
    fName: 'பெயர் *',
    pName: 'உங்கள் முழுப் பெயர்',
    fPhone: 'WhatsApp / தொலைபேசி *',
    fEmail: 'மின்னஞ்சல் (விருப்பம்)',
    fLang: 'விரும்பும் மொழி *',
    fService: 'சேவை பிரிவு *',
    fEntity: 'நிறுவனம் / நிகழ்வு பெயர்',
    pEntity: 'நிறுவனம், ஹோட்டல் அல்லது தம்பதி பெயர்',
    fBudget: 'பட்ஜெட் வரம்பு (LKR)',
    fDate: 'எதிர்பார்க்கும் தேதி',
    fRef: 'மாதிரி இணைப்பு (விருப்பம்)',
    fBrief: 'சுருக்கமான விவரம் *',
    pBrief: 'பக்கங்கள், மொழிகள், வசதிகள் அல்லது நிகழ்வு விவரங்கள்.',
    fConsent: 'இந்த விசாரணை தொடர்பாக AAC Royal Art Creation என்னைத் தொடர்பு கொள்ள சம்மதிக்கிறேன்.',
    fDisclaimer:
      'முக்கியம்: விசாரணை அனுப்புவது ஆர்டர், முன்பதிவு, கட்டணம் அல்லது விநியோக தேதியை உறுதி செய்யாது. மதிப்பாய்வுக்குப் பிறகு இறுதி விலை வழங்கப்படும்.',
    fNote: 'சமர்ப்பித்த பிறகு சுருக்கக் குறிப்பு தயாராகும்.',
    fSubmit: 'விசாரணையை அனுப்புக',
    successTitle: 'விசாரணை தயாரானது',
    successCopy:
      'நினைவூட்டல்: இது ஆர்டரை உறுதி செய்யாது. கீழுள்ள சுருக்கத்தை நகலெடுத்து AAC குழுவுடன் நேரடியாகப் பகிரவும்.',
    copySummary: 'சுருக்கத்தை நகலெடு',
    copiedSummary: 'நகலெடுக்கப்பட்டது!',
    slides: [
      { cap: 'வணிக இணையதள ஸ்டுடியோ', title: 'ஹோட்டல்கள், கடைகள் & சேவைகள்.' },
      { cap: 'திருமண ஸ்டுடியோ', title: 'மும்மொழி தளங்கள் & டிஜிட்டல் கார்டுகள்.' },
      { cap: 'டிஜிட்டல் அடையாளம் & QR', title: 'விரைவு QR விசிட்டிங் கார்டுகள்.' },
    ],
    pricing: [
      { name: 'அடிப்படை வணிக தளம்', price: 'LKR 15,000+', serviceCategory: 'Business Website Studio', budgetOption: 'LKR 10,000 – 25,000' },
      { name: 'தொழில்முறை இணையதளம்', price: 'LKR 25,000–30,000+', serviceCategory: 'Business Website Studio', budgetOption: 'LKR 25,000 – 45,000' },
      { name: 'பிரீமியம் 3D இணையதளம்', price: 'LKR 45,000+', serviceCategory: 'Advanced Digital Solutions', budgetOption: 'LKR 45,000+' },
      { name: 'டிஜிட்டல் திருமண கார்டு', price: 'LKR 3,000+', serviceCategory: 'Digital Wedding Card Studio', budgetOption: 'LKR 2,500 – 10,000' },
      { name: 'அனிமேஷன் திருமண கார்டு', price: 'LKR 5,000+', serviceCategory: 'Digital Wedding Card Studio', budgetOption: 'LKR 2,500 – 10,000' },
      { name: 'திருமண இணையதளம்', price: 'LKR 10,000+', serviceCategory: 'Wedding Website Studio', budgetOption: 'LKR 10,000 – 25,000' },
      { name: 'திருமண தளம் + கார்டு', price: 'LKR 15,000+', featured: true, serviceCategory: 'Wedding Website + Card', budgetOption: 'LKR 10,000 – 25,000' },
      { name: 'QR டிஜிட்டல் கார்டு', price: 'LKR 2,500+', serviceCategory: 'Digital Identity & QR Studio', budgetOption: 'LKR 2,500 – 10,000' },
      { name: 'டிஜிட்டல் மெனு', price: 'LKR 5,000+', serviceCategory: 'Creative Design Studio', budgetOption: 'LKR 2,500 – 10,000' },
      { name: 'லோகோ / பிராண்டிங்', price: 'LKR 3,000+', serviceCategory: 'Creative Design Studio', budgetOption: 'LKR 2,500 – 10,000' },
    ],
    priceBtn: 'தேர்வு செய்க',
    faqs: [
      {
        q: 'டொமைன் மற்றும் ஹோஸ்டிங் ஆரம்ப விலையில் சேருமா?',
        a: 'டொமைன், ஹோஸ்டிங் மற்றும் மூன்றாம் தரப்பு சேவைகள் திட்டத்தின் இறுதி விலைப்பட்டியலில் தெளிவாகத் தனித்தனியாகக் குறிப்பிடப்படும்.',
      },
      {
        q: 'விசாரணை அனுப்பினால் முன்பதிவு உறுதியாகிவிடுமா?',
        a: 'இல்லை. விசாரணை என்பது உங்கள் தேவைகளைப் புரிந்துகொள்வதற்கான முதல் படி மட்டுமே; ஒப்புதல் அளித்த பின்னரே பணி தொடங்கும்.',
      },
      {
        q: 'தமிழ், ஆங்கிலம், சிங்களம் ஆகிய மூன்று மொழிகளிலும் தருவீர்களா?',
        a: 'ஆம். மூன்று மொழிகளும் சரியான Unicode எழுத்துருக்களுடன் மொபைல் திரைகளுக்கு ஏற்ப உருவாக்கப்படும்.',
      },
      {
        q: 'தம்பதியர் புகைப்படங்கள் மற்றும் நிறுவன விவரங்கள் எவ்வாறு கையாளப்படும்?',
        a: 'வாடிக்கையாளரின் நேரடி அனுமதி இல்லாமல் எந்தவொரு புகைப்படமும் அல்லது தனிப்பட்ட விவரமும் வெளியிடப்படாது.',
      },
    ],
    serviceDetails: {
      business: {
        idx: '01',
        title: 'வணிக இணையதள ஸ்டுடியோ',
        subtitle: 'தொழில்முறை ஆன்லைன் அடையாளம் தேவைப்படும் வணிகங்களுக்கான இணையதளங்கள்.',
        included: ['நிறுவன இணையதளம்', 'ஹோட்டல் மற்றும் விடுதி தளம்', 'உணவகம் & கஃபே தளம்', 'கடை & சில்லறை பட்டியல்', 'சலூன் & அழகு நிலையம்', 'கல்வி & பயிற்சி தளம்', 'சுற்றுலா & டாக்சி தளம்', 'லேண்டிங் பக்கம்', 'இணையதள மேம்படுத்தல்'],
        deliverables: ['முகப்பு / எங்களைப் பற்றி / சேவைகள் / கேலரி / தொடர்பு', 'WhatsApp அல்லது விசாரணை பொத்தான்', 'வரைபடம் & சமூக இணைப்புகள்', 'அடிப்படை SEO & மொபைல் வடிவமைப்பு', 'விருப்ப மெனு, பட்டியல் அல்லது முன்பதிவு வசதி'],
        note: 'இறுதி பக்கங்கள், முன்பதிவு இணைப்புகள், உள்ளடக்கம் மற்றும் ஹோஸ்டிங் விலைப்பட்டியலைப் பொறுத்தது.',
      },
      weddingWeb: {
        idx: '02',
        title: 'திருமண இணையதள ஸ்டுடியோ',
        subtitle: 'தம்பதியர் மற்றும் விருந்தினர்களுக்கான பகிரக்கூடிய திருமண இணைய அனுபவம்.',
        included: ['தம்பதி திருமண இணையதளம்', 'நிகழ்வு அட்டவணை & இடம்', 'கவுண்ட்டவுன் & புகைப்படத் தொகுப்பு', 'RSVP படிவம்', 'வரைபட வழி காட்டி', 'மும்மொழி தகவல்', 'QR பகிர்வு'],
        deliverables: ['தம்பதியர் பெயர்கள் & அனுமதிக்கப்பட்ட படங்கள்', 'தேதி, இடம் & அட்டவணை', 'மொபைல்-முதல் விருந்தினர் அனுபவம்', 'பகிரக்கூடிய URL & QR', 'விருப்ப RSVP தரவு மேலாண்மை'],
        note: 'வாடிக்கையாளர் அனுமதி இன்றி தம்பதியர் படங்கள் வெளியிடப்படாது.',
      },
      weddingCard: {
        idx: '03',
        title: 'டிஜிட்டல் திருமண அழைப்பிதழ் ஸ்டுடியோ',
        subtitle: 'நேர்த்தியான மற்றும் எளிதில் பகிரக்கூடிய டிஜிட்டல் அழைப்பிதழ்கள்.',
        included: ['நிலையான டிஜிட்டல் கார்டு', 'அனிமேஷன் அழைப்பிதழ்', 'ஸ்க்ரோல்-ஸ்டோரி அழைப்பிதழ்', 'வீடியோ அழைப்பிதழ்', 'தமிழ், English & சிங்கள பதிப்புகள்', 'மலர் / புகைப்பட தீம்கள்', 'QR & பகிர்வு இணைப்பு'],
        deliverables: ['அங்கீகரிக்கப்பட்ட வாசகம்', 'பெயர், தேதி, நேரம் & இடம்', 'அசல் வடிவமைப்பு', 'மொபைல் திரைக்கு ஏற்ற அமைப்பு', 'ஒப்புக்கொண்ட வடிவத்தில் கோப்பு'],
        note: 'அனிமேஷன் தரம், திருத்தங்கள் மற்றும் வீடியோ நீளம் இறுதி விலையைத் தீர்மானிக்கும்.',
      },
      qrIdentity: {
        idx: '04',
        title: 'டிஜிட்டல் அடையாளம் & QR ஸ்டுடியோ',
        subtitle: 'QR குறியீடு மூலம் உடனடியாகத் திறந்து பகிரக்கூடிய டிஜிட்டல் அடையாளம்.',
        included: ['QR டிஜிட்டல் வணிக அட்டை', 'டிஜிட்டல் விசிட்டிங் கார்டு', 'தனிநபர் போர்ட்ஃபோலியோ', 'வணிக சுயவிவர பக்கம்', 'நிகழ்வு QR பக்கம்', 'தொடர்பு & சமூக இணைப்பு மையம்'],
        deliverables: ['பெயர், பதவி & தொடர்பு விவரம்', 'சரிபார்க்கப்பட்ட நேரடி URL இணைப்பு', 'QR உடன் தெளிவான குறுகிய URL', 'மற்றொரு தொலைபேசியில் ஸ்கேன் சோதனை'],
        note: 'இலக்கு URL மாறினால் QR குறியீட்டைப் புதுப்பிக்க வேண்டியிருக்கலாம்.',
      },
      creative: {
        idx: '05',
        title: 'படைப்பாற்றல் வடிவமைப்பு ஸ்டுடியோ',
        subtitle: 'அனைத்து டிஜிட்டல் தளங்களிலும் பிராண்ட் ஒற்றுமையைக் காக்கும் வடிவமைப்பு.',
        included: ['லோகோ & பிராண்ட் அடையாளம்', 'போஸ்டர் & விளம்பர வடிவமைப்பு', 'சமூக ஊடக பதிவு & ஸ்டோரி', 'உணவக மெனு & விலைப்பட்டியல்', 'பேனர் & சலுகை வடிவமைப்பு', 'நிகழ்வு கிராபிக்ஸ்', 'தனிப்பயன் ஓவியங்கள்'],
        deliverables: ['பிராண்ட் சுருக்கம்', 'சரியான அளவு மற்றும் கோப்பு வடிவம்', 'ஒப்புக்கொண்டால் திருத்தக்கூடிய மூலக் கோப்பு', 'பயன்பாட்டு உரிமை தெளிவு'],
        note: 'அச்சு செலவு, கட்டண எழுத்துருக்கள் மற்றும் மூலக் கோப்பு ஒப்படைப்பு தனித்தனியாகக் குறிப்பிடப்படும்.',
      },
      advanced: {
        idx: '06',
        title: 'மேம்பட்ட டிஜிட்டல் தீர்வுகள்',
        subtitle: 'சாதாரண இணையதளத்தைத் தாண்டி தானியங்கி பணிப்பாய்வு தேவைப்படும் வணிகங்களுக்கு.',
        included: ['முன்பதிவு & விசாரணை அமைப்பு', 'நிர்வாக டாஷ்போர்டு', 'பொருட்கள் & சேவை பட்டியல்', 'தனிப்பயன் வெப் செயலி', 'வணிக தானியங்கி இணைப்பு', 'வாடிக்கையாளர் விசாரணை கண்காணிப்பு', 'பராமரிப்பு & கண்காணிப்பு'],
        deliverables: ['தேவைகள் & பணிப்பாய்வு வரைபடம்', 'பங்கு & அனுமதி திட்டம்', 'தரவுத்தளம் & காப்புப்பிரதி திட்டம்', 'சோதனை & கையேடு'],
        note: 'மூன்றாம் தரப்பு API, கட்டண நுழைவாயில் மற்றும் தரவுத்தள கட்டணங்களுக்கு தனி அனுமதி தேவை.',
      },
    },
    legal: {
      privacy: {
        title: 'தனியுரிமை அறிவிப்பு',
        body: 'AAC Royal Art Creation உங்கள் தனியுரிமையை மதிக்கிறது. உங்கள் விசாரணை விவரங்கள் விலைப்பட்டியல் தயாரிப்பதற்காக மட்டுமே பயன்படுத்தப்படும். வாடிக்கையாளர் அனுமதி இன்றி எந்தவொரு புகைப்படமும் வெளியிடப்படாது.',
      },
      terms: {
        title: 'சேவை விதிமுறைகள்',
        body: 'காட்டப்பட்டுள்ள ஆரம்ப விலைகள் LKR திட்டமிடல் வழிகாட்டி மட்டுமே. விசாரணை அனுப்புவது முன்பதிவை உறுதி செய்யாது.',
      },
    },
  },

  si: {
    metaTitle: 'AAC Royal Art Creation — ප්‍රිමියම් ඩිජිටල් අත්දැකීම්',
    skip: 'අන්තර්ගතයට යන්න',
    loaderTagline: 'ප්‍රිමියම් ඩිජිටල් අත්දැකීම්. දැරිය හැකි ව්‍යාපාරික විසඳුම්.',
    loading: 'පූරණය වෙමින්',
    navHome: 'මුල් පිටුව',
    navServices: 'සේවා',
    navPortfolio: 'නිර්මාණ',
    navWedding: 'මංගල මැදිරිය',
    navPricing: 'මිල ගණන්',
    navAbout: 'අප ගැන',
    navContact: 'සම්බන්ධ වන්න',
    menuBtn: 'මෙනුව',
    closeBtn: 'වසන්න',
    heroEyebrow: 'AAC Royal Art Creation',
    heroH1: ['ඔබේ අදහස්', 'වර්ධනය කරන', 'ඩිජිටල් අත්දැකීම්.'],
    heroSubtitle:
      'ව්‍යාපාරික වෙබ් අඩවි, මංගල අත්දැකීම්, ඩිජිටල් අනන්‍යතාව, නිර්මාණශීලී සැලසුම් සහ අභිරුචි විසඳුම් — ඔබේ ඉලක්ක සහ අයවැය අනුව.',
    heroBadge: 'අංශ 6ක් · සිංහල, தமிழ் & English · ශ්‍රී ලංකාව',
    ctaQuote: 'මිල ගණන් ඉල්ලන්න',
    ctaExplore: 'සේවා බලන්න',
    divisionsLabel: 'ප්‍රධාන අංශ හය',
    divShort1: 'ව්‍යාපාරික වෙබ්',
    divShort2: 'මංගල වෙබ්',
    divShort3: 'මංගල කාඩ්පත්',
    divShort4: 'QR අනන්‍යතාව',
    divShort5: 'නිර්මාණ සැලසුම්',
    divShort6: 'ඩිජිටල් විසඳුම්',
    statusLeft: 'ජංගම-මුල් · වේගවත් ක්‍රියාකාරිත්වය',
    statusCenter: 'English · தமிழ் · සිංහල',
    statusScroll: 'පහළට යන්න',
    aboutEyebrow: 'අපගේ ප්‍රවේශය',
    aboutNote: 'සේවා, උදාහරණ, ආරම්භක මිල ගණන් සහ විමසීම් එකම තැනකින්.',
    aboutHeadlineMain: 'ප්‍රිමියම් ඩිජිටල් අත්දැකීම්.',
    aboutHeadlineSub:
      ' දැරිය හැකි ව්‍යාපාරික විසඳුම්. විශ්වාසනීය දිගුකාලීන සහාය — සිංහල, දෙමළ සහ ඉංග්‍රීසි භාෂාවලින්.',
    prin1Title: 'පැහැදිලි විෂය පථය',
    prin1Copy: 'වැඩ ආරම්භ කිරීමට පෙර ඇතුළත් දෑ, බැහැර කිරීම් සහ මිල පැහැදිලිව දැක්වේ.',
    prin2Title: 'ජංගම-මුල් නිර්මාණ',
    prin2Copy: 'Android සහ iOS දුරකථන සඳහා පහසුවෙන් කියවිය හැකි පරිදි පරීක්ෂා කර ඇත.',
    prin3Title: 'දිගුකාලීන සහාය',
    prin3Copy: 'දියත් කිරීමෙන් පසු විශ්වාසනීය නඩත්තු හා QR පරීක්ෂාව.',
    aboutQuickLinks: 'ක්ෂණික පිවිසුම්',
    btnGetQuote: 'මිල ඉල්ලන්න',
    btnQr: 'QR සබැඳි',
    btnPricing: 'ආරම්භක මිල',
    band1: 'නිර්මාණය',
    band2: 'රාජකීය',
    band4: 'දියුණුව',
    servicesEyebrow: 'සේවා අංශ හය',
    servicesHeading: 'AAC මඟින් ඔබට ලබාදෙන සේවා',
    servicesSub: 'ඇතුළත් සේවා සහ විස්තර බැලීමට ඕනෑම අංශයක් තෝරන්න.',
    svc1Title: 'ව්‍යාපාරික වෙබ් අඩවි මැදිරිය',
    svc1Short: 'හෝටල්, ආපනශාලා, වෙළඳසැල්, රූපලාවන්‍යාගාර සහ සංචාරක වෙබ් අඩවි.',
    svc2Title: 'මංගල වෙබ් අඩවි මැදිරිය',
    svc2Short: 'කාලසටහන, countdown, RSVP, සිතියම් සහ QR බෙදාගැනීම.',
    svc3Title: 'ඩිජිටල් මංගල කාඩ්පත් මැදිරිය',
    svc3Short: 'සිංහල, දෙමළ සහ ඉංග්‍රීසි භාෂාවෙන් static, animated හා වීඩියෝ ආරාධනා.',
    svc4Title: 'ඩිජිටල් අනන්‍යතා සහ QR මැදිරිය',
    svc4Short: 'QR ව්‍යාපාරික කාඩ්පත්, සබැඳි පිටු සහ උත්සව QR පිටු.',
    svc5Title: 'නිර්මාණශීලී සැලසුම් මැදිරිය',
    svc5Short: 'ලාංඡන (Logo), පෝස්ටර්, සමාජ මාධ්‍ය නිර්මාණ සහ ඩිජිටල් මෙනු.',
    svc6Title: 'උසස් ඩිජිටල් විසඳුම්',
    svc6Short: 'වෙන්කරවා ගැනීමේ පද්ධති, පාලන පුවරු සහ අභිරුචි වෙබ් යෙදුම්.',
    svcIncludedLbl: 'මෙම අංශයට ඇතුළත් සේවා',
    svcDeliverablesLbl: 'ප්‍රධාන ප්‍රතිදානයන් (ව්‍යාපෘතිය අනුව තහවුරු කෙරේ)',
    svcNoteLbl: 'විෂය පථ සටහන',
    portfolioEyebrow: 'නිර්මාණ සහ ආදර්ශන ලේඛනය',
    portfolioHeading: 'තෝරාගත් ආදර්ශන',
    portfolioRule:
      'පැහැදිලි රීතිය: පාරිභෝගික අවසරය ඇති ව්‍යාපෘති පමණක් Live Project ලෙස දක්වනු ලැබේ; ආදර්ශන Concept Demo හෝ Design Reference ලෙස සඳහන් වේ.',
    demo1Meta: 'ව්‍යාපාරික ආදර්ශනය · QR 1',
    demo1Desc: 'QR 1 (WD ලකුණ) හරහා සම්බන්ධ වන අන්තර්ක්‍රියාකාරී වෙබ් ආදර්ශනය.',
    demo2Meta: 'මැදිරි වෙබ් අඩවිය · නිර්මාණ',
    demo2Desc: 'AAC Royal Art Creation හි දැනට පවතින වෙබ් අඩවිය.',
    demo3Meta: 'නවීන අත්දැකීම · QR 3',
    demo3Desc: 'QR 3 (AAC ඔටුනු ලකුණ) සමඟ සම්බන්ධ වූ අන්තර්ක්‍රියාකාරී අත්දැකීම.',
    demo4Meta: 'ආගන්තුක සත්කාර ආදර්ශනය · යොමුව',
    demo4Desc: 'බංගලා සහ නිවාඩු නිකේතන වෙබ් සැලසුම් ආදර්ශනය (අවසර සමාලෝචනයට යටත්ය).',
    statusConcept: 'සංකල්ප ආදර්ශනය',
    statusExisting: 'පවතින AAC අඩවිය',
    statusReference: 'සැලසුම් යොමුව',
    tagPortfolio: 'නිර්මාණ',
    tagHospitality: 'ආගන්තුක සත්කාර',
    weddingEyebrow: 'විශේෂ මැදිරිය',
    weddingHeading: 'මංගල වෙබ් අඩවි සහ ඩිජිටල් ආරාධනා',
    weddingCopy:
      'සිංහල, දෙමළ සහ ඉංග්‍රීසි භාෂාවලින් WhatsApp සහ QR මඟින් පහසුවෙන් බෙදාගත හැකි අලංකාර මංගල අත්දැකීම්.',
    weddingPrivacy:
      'පෞද්ගලිකත්ව රීතිය: යුවළගේ ඡායාරූප හා පෞද්ගලික තොරතුරු පැහැදිලි අවසරයකින් තොරව ප්‍රකාශයට පත් නොකෙරේ.',
    weddingCta: 'මංගල ආරාධනාව සැලසුම් කරන්න',
    wedF1Title: 'යුවළ වෙබ් අඩවි',
    wedF1Copy: 'උත්සව කාලසටහන, countdown, ඡායාරූප, සිතියම සහ RSVP පෝරමය.',
    wedF2Title: 'ඩිජිටල් ආරාධනා',
    wedF2Copy: 'ජංගම දුරකථන සඳහා ගැලපෙන static, animated සහ වීඩියෝ ආරාධනා.',
    wedF3Title: 'ත්‍රිභාෂා සංස්කරණ',
    wedF3Copy: 'නිවැරදි සිංහල, දෙමළ සහ ඉංග්‍රීසි අකුරු සහිත අලංකාර තේමා.',
    wedF4Title: 'QR බෙදාගැනීම',
    wedF4Copy: 'පරීක්ෂා කළ QR කේතය සහ කෙටි වෙබ් සබැඳිය.',
    pricingEyebrow: 'මිල ගණන් රාමුව — ආරම්භක මාර්ගෝපදේශය',
    pricingHeading: 'ආරම්භක මිල පරාසයන් (LKR)',
    pricingDisclaimer:
      'සටහන: මෙහි දැක්වෙන මිල ගණන් සැලසුම් මාර්ගෝපදේශ පමණි. අවසන් මිල පිටු ගණන, පහසුකම්, සංශෝධන, domain/hosting සහ සහාය අනුව තීරණය වේ.',
    qrEyebrow: 'QR ලේඛනය සහ පරීක්ෂාව',
    qrHeading: 'සැපයූ QR ගමනාන්ත',
    qr1Title: 'QR 1 — WD ලකුණ',
    qr1Status: 'සබැඳිය තහවුරුයි. මුද්‍රණයට පෙර Wi-Fi සහ mobile data මත පරීක්ෂා කරන්න.',
    qr2Title: 'QR 2 — AAC ලකුණ',
    qr2Url: 'සත්‍යාපනය අපේක්ෂිතයි',
    qr2Status: 'මුල් පරීක්ෂණයේදී කියවීමට නොහැකි විය; නැවත ස්කෑන් කර තහවුරු කිරීම අවශ්‍යයි.',
    qr3Title: 'QR 3 — AAC ඔටුනු ලකුණ',
    qr3Status: 'ගමනාන්තය තහවුරුයි. මුද්‍රණයේදී quiet zone සහ URL පැහැදිලිව තබන්න.',
    statsEyebrow: 'ව්‍යුහය සහ ප්‍රමිතිය',
    statsHeading: 'විමසීමේ සිට අනුමත දියත් කිරීම දක්වා විධිමත් ක්‍රියාවලිය.',
    stat1Label: 'විශේෂිත සේවා අංශ',
    stat2Label: 'භාෂා (EN / தமிழ் / සිංහල)',
    stat3Label: 'පැහැදිලි LKR ආරම්භක මට්ටම්',
    stat4Label: 'අනුමැතිය මත පදනම් වූ නිමාව',
    faqHeading: 'නිතර අසන ප්‍රශ්න',
    footerHeading: 'ඔබේ ඩිජිටල් අනන්‍යතාව ගොඩනඟන්නට සූදානම්ද?',
    footerCta: 'මිල ගණන් ඉල්ලන්න',
    footerTagline:
      'ප්‍රිමියම් ඩිජිටල් අත්දැකීම්. දැරිය හැකි ව්‍යාපාරික විසඳුම්. විශ්වාසනීය දිගුකාලීන සහාය.',
    footerColNav: 'මෙනුව',
    footerColDivisions: 'අංශ',
    footerColSupport: 'සහාය',
    legalPrivacy: 'පෞද්ගලිකත්ව දැන්වීම',
    legalTerms: 'සේවා කොන්දේසි',
    modalEyebrow: 'මිල ගණන් විමසීම',
    modalTitle: 'ඔබ ගොඩනඟන්නට යන දේ ගැන කියන්න.',
    fName: 'නම *',
    pName: 'ඔබේ සම්පූර්ණ නම',
    fPhone: 'WhatsApp / දුරකථන *',
    fEmail: 'විද්‍යුත් තැපෑල (විකල්ප)',
    fLang: 'කැමති භාෂාව *',
    fService: 'සේවා අංශය *',
    fEntity: 'ව්‍යාපාරයේ / උත්සවයේ නම',
    pEntity: 'ආයතනය, හෝටලය හෝ යුවළගේ නම්',
    fBudget: 'අයවැය පරාසය (LKR)',
    fDate: 'අපේක්ෂිත දිනය',
    fRef: 'උදාහරණ සබැඳිය (විකල්ප)',
    fBrief: 'කෙටි විස්තරය *',
    pBrief: 'පිටු, භාෂා, පහසුකම් හෝ උත්සව විස්තර.',
    fConsent: 'මෙම විමසීම සම්බන්ධයෙන් AAC Royal Art Creation මා හා සම්බන්ධ වීමට එකඟ වෙමි.',
    fDisclaimer:
      'වැදගත්: විමසීමක් යැවීමෙන් ඇණවුමක්, වෙන්කිරීමක්, ගෙවීමක් හෝ බෙදාහැරීමේ දිනයක් තහවුරු නොවේ.',
    fNote: 'ඉදිරිපත් කිරීමෙන් පසු සාරාංශය සකස් වේ.',
    fSubmit: 'විමසීම යවන්න',
    successTitle: 'විමසීම සකස් කරන ලදී',
    successCopy:
      'මතක් කිරීම: මෙය ඇණවුමක් තහවුරු නොකරයි. පහත සාරාංශය පිටපත් කර AAC වෙත යොමු කරන්න.',
    copySummary: 'සාරාංශය පිටපත් කරන්න',
    copiedSummary: 'පිටපත් විය!',
    slides: [
      { cap: 'ව්‍යාපාරික වෙබ් මැදිරිය', title: 'හෝටල්, වෙළඳසැල් සහ සේවා.' },
      { cap: 'මංගල මැදිරිය', title: 'ත්‍රිභාෂා වෙබ් හා ඩිජිටල් කාඩ්.' },
      { cap: 'ඩිජිටල් අනන්‍යතාව සහ QR', title: 'ක්ෂණික QR ව්‍යාපාරික කාඩ්.' },
    ],
    pricing: [
      { name: 'මූලික ව්‍යාපාරික වෙබ් අඩවිය', price: 'LKR 15,000+', serviceCategory: 'Business Website Studio', budgetOption: 'LKR 10,000 – 25,000' },
      { name: 'වෘත්තීය වෙබ් අඩවිය', price: 'LKR 25,000–30,000+', serviceCategory: 'Business Website Studio', budgetOption: 'LKR 25,000 – 45,000' },
      { name: 'ප්‍රිමියම් 3D වෙබ් අඩවිය', price: 'LKR 45,000+', serviceCategory: 'Advanced Digital Solutions', budgetOption: 'LKR 45,000+' },
      { name: 'ඩිජිටල් මංගල කාඩ්පත', price: 'LKR 3,000+', serviceCategory: 'Digital Wedding Card Studio', budgetOption: 'LKR 2,500 – 10,000' },
      { name: 'සජීවීකරණ මංගල කාඩ්පත', price: 'LKR 5,000+', serviceCategory: 'Digital Wedding Card Studio', budgetOption: 'LKR 2,500 – 10,000' },
      { name: 'මංගල වෙබ් අඩවිය', price: 'LKR 10,000+', serviceCategory: 'Wedding Website Studio', budgetOption: 'LKR 10,000 – 25,000' },
      { name: 'මංගල වෙබ් + කාඩ්පත', price: 'LKR 15,000+', featured: true, serviceCategory: 'Wedding Website + Card', budgetOption: 'LKR 10,000 – 25,000' },
      { name: 'QR ඩිජිටල් ව්‍යාපාරික කාඩ්', price: 'LKR 2,500+', serviceCategory: 'Digital Identity & QR Studio', budgetOption: 'LKR 2,500 – 10,000' },
      { name: 'ඩිජිටල් මෙනුව', price: 'LKR 5,000+', serviceCategory: 'Creative Design Studio', budgetOption: 'LKR 2,500 – 10,000' },
      { name: 'ලාංඡන / සන්නාමකරණය', price: 'LKR 3,000+', serviceCategory: 'Creative Design Studio', budgetOption: 'LKR 2,500 – 10,000' },
    ],
    priceBtn: 'තෝරන්න',
    faqs: [
      {
        q: 'ආරම්භක මිලට Domain සහ Hosting ඇතුළත්ද?',
        a: 'Domain, Hosting සහ තෙවන පාර්ශවීය සේවා ගාස්තු අවසන් මිල ගණන් පත්‍රයේ වෙනම පැහැදිලිව සඳහන් කෙරේ.',
      },
      {
        q: 'විමසීමක් යැවීමෙන් වෙන්කිරීමක් තහවුරු වේද?',
        a: 'නැත. විමසීමක් යනු අවශ්‍යතා සමාලෝචනය සඳහා පළමු පියවර පමණි.',
      },
      {
        q: 'සිංහල, දෙමළ සහ ඉංග්‍රීසි භාෂා තුනෙන්ම ලබාගත හැකිද?',
        a: 'ඔව්. ජංගම දුරකථන සඳහා නිවැරදි Unicode අකුරු සමඟ භාෂා තුනම සහාය දක්වයි.',
      },
      {
        q: 'පාරිභෝගික ඡායාරූප සහ විස්තර ආරක්ෂා වන්නේ කෙසේද?',
        a: 'පාරිභෝගිකයාගේ පැහැදිලි අවසරයකින් තොරව කිසිදු ඡායාරූපයක් හෝ පෞද්ගලික තොරතුරක් පළ නොකෙරේ.',
      },
    ],
    serviceDetails: {
      business: {
        idx: '01',
        title: 'ව්‍යාපාරික වෙබ් අඩවි මැදිරිය',
        subtitle: 'වෘත්තීය අන්තර්ජාල පෙනුමක් අවශ්‍ය ව්‍යාපාර සඳහා.',
        included: ['ආයතනික වෙබ් අඩවිය', 'හෝටල් සහ බංගලා', 'ආපනශාලා සහ කැෆේ', 'වෙළඳසැල් නාමාවලිය', 'රූපලාවන්‍යාගාර', 'අධ්‍යාපන ආයතන', 'සංචාරක සේවා', 'Landing පිටු', 'වෙබ් ප්‍රතිසංස්කරණය'],
        deliverables: ['මුල් / අප ගැන / සේවා / ගැලරිය / සම්බන්ධ වන්න', 'WhatsApp හෝ විමසීම් බොත්තම', 'සිතියම් සහ සමාජ මාධ්‍ය සබැඳි', 'මූලික SEO සහ ජංගම අනුකූලතාව', 'විකල්ප මෙනු හෝ වෙන්කරවා ගැනීමේ පද්ධති'],
        note: 'අවසන් පිටු ගණන, domain සහ hosting අවසන් මිල ගණන මත රඳා පවතී.',
      },
      weddingWeb: {
        idx: '02',
        title: 'මංගල වෙබ් අඩවි මැදිරිය',
        subtitle: 'යුවළ සහ ආරාධිතයන් සඳහා බෙදාගත හැකි මංගල වෙබ් අත්දැකීමක්.',
        included: ['යුවළ මංගල වෙබ් අඩවිය', 'උත්සව කාලසටහන', 'Countdown සහ ඡායාරූප', 'RSVP පෝරමය', 'Google සිතියම්', 'ත්‍රිභාෂා තොරතුරු', 'QR බෙදාගැනීම'],
        deliverables: ['යුවළගේ නම් සහ අනුමත ඡායාරූප', 'දිනය, ස්ථානය සහ කාලසටහන', 'ජංගම-මුල් අත්දැකීම', 'බෙදාගත හැකි URL සහ QR', 'විකල්ප RSVP දත්ත'],
        note: 'පැහැදිලි අවසරයකින් තොරව යුවළගේ ඡායාරූප පළ නොකෙරේ.',
      },
      weddingCard: {
        idx: '03',
        title: 'ඩිජිටල් මංගල කාඩ්පත් මැදිරිය',
        subtitle: 'පහසුවෙන් බෙදාගත හැකි අලංකාර ඩිජිටල් ආරාධනා.',
        included: ['Static ඩිජිටල් ආරාධනාව', 'Animated ආරාධනාව', 'Scroll-story ආරාධනාව', 'වීඩියෝ ආරාධනාව', 'සිංහල, දෙමළ සහ ඉංග්‍රීසි', 'මල් හෝ ඡායාරූප තේමා', 'QR සහ සබැඳිය'],
        deliverables: ['අනුමත වචන මාලාව', 'නම්, දිනය, වේලාව සහ ස්ථානය', 'මුල් නිර්මාණය', 'දුරකථන තිරයට ගැලපෙන දසුන', 'එකඟ වූ ආකෘතියෙන් අපනයනය'],
        note: 'සජීවීකරණ සංකීර්ණතාව සහ වීඩියෝ දිග අවසන් මිලට බලපායි.',
      },
      qrIdentity: {
        idx: '04',
        title: 'ඩිජිටල් අනන්‍යතා සහ QR මැදිරිය',
        subtitle: 'QR කේතයකින් ක්ෂණිකව විවෘත කළ හැකි ඩිජිටල් අනන්‍යතාව.',
        included: ['QR ඩිජිටල් ව්‍යාපාරික කාඩ්', 'ඩිජිටල් හැඳුනුම්පත', 'පෞද්ගලික portfolio', 'ව්‍යාපාරික පිටුව', 'උත්සව QR පිටුව', 'සබැඳි මධ්‍යස්ථානය'],
        deliverables: ['නම, තනතුර සහ සම්බන්ධතා විස්තර', 'සජීවී URL වෙත QR යොමුව', 'QR අසල කෙටි URL', 'වෙනත් දුරකථනයකින් QR පරීක්ෂාව'],
        note: 'ගමනාන්ත URL වෙනස් වුවහොත් QR කේතය යාවත්කාලීන කළ යුතුය.',
      },
      creative: {
        idx: '05',
        title: 'නිර්මාණශීලී සැලසුම් මැදිරිය',
        subtitle: 'සෑම ඩිජිටල් තලයකම සන්නාම ඒකාකාරිත්වය රකින නිර්මාණ.',
        included: ['ලාංඡන සහ සන්නාම අනන්‍යතාව', 'පෝස්ටර් සහ දැන්වීම්', 'සමාජ මාධ්‍ය පෝස්ට්', 'ආපනශාලා මෙනු', 'බැනර් නිර්මාණ', 'උත්සව ග්‍රැෆික්ස්', 'අභිරුචි චිත්‍ර'],
        deliverables: ['සන්නාම විස්තරය', 'අනුමත මානයන් සහ ගොනු ආකෘති', 'එකඟ වූ සංස්කරණය කළ හැකි ගොනු', 'භාවිත අයිතිවාසිකම්'],
        note: 'මුද්‍රණ කටයුතු සහ ගෙවන ලද අකුරු බලපත්‍ර වෙනම සඳහන් කෙරේ.',
      },
      advanced: {
        idx: '06',
        title: 'උසස් ඩිජිටල් විසඳුම්',
        subtitle: 'සාමාන්‍ය වෙබ් අඩවියකින් ඔබ්බට කාර්ය ප්‍රවාහ අවශ්‍ය ව්‍යාපාර සඳහා.',
        included: ['වෙන්කරවා ගැනීමේ පද්ධති', 'පාලන පුවරු (Dashboards)', 'නිෂ්පාදන නාමාවලි', 'අභිරුචි වෙබ් යෙදුම්', 'ස්වයංක්‍රීයකරණ සම්බන්ධතා', 'පාරිභෝගික විමසීම් කළමනාකරණය', 'නඩත්තු හා අධීක්ෂණය'],
        deliverables: ['අවශ්‍යතා සහ කාර්ය ප්‍රවාහ සැලැස්ම', 'භූමිකා හා අවසර සැලැස්ම', 'දත්ත ආකෘතිය සහ backup', 'පරීක්ෂණ සහ ලියකියවිලි'],
        note: 'තෙවන පාර්ශවීය API සහ ගෙවීම් ද්වාර සඳහා වෙනම අනුමැතිය අවශ්‍ය වේ.',
      },
    },
    legal: {
      privacy: {
        title: 'පෞද්ගලිකත්ව දැන්වීම',
        body: 'AAC Royal Art Creation ඔබේ පෞද්ගලිකත්වයට ගරු කරයි. විමසීම් තොරතුරු භාවිතා කරනුයේ මිල ගණන් සැකසීමට පමණි.',
      },
      terms: {
        title: 'සේවා කොන්දේසි',
        body: 'දැක්වෙන මිල ගණන් LKR ආරම්භක මාර්ගෝපදේශ පමණි. විමසීමක් යැවීමෙන් ඇණවුමක් තහවුරු නොවේ.',
      },
    },
  },
};
