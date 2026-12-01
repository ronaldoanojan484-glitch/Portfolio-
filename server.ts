import 'dotenv/config';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import express, { type Request, type Response } from 'express';
import { createServer as createViteServer } from 'vite';
import { z } from 'zod';
import {
  UPLOADS_DIR,
  getDb,
  persistDb,
  recordVersion,
  toAdminStatePayload,
  toPublicSitePayload,
} from './server/cmsStore.ts';
import {
  authenticateRequest,
  buildOtpAuthUri,
  checkLoginRateLimit,
  clearSessionCookie,
  consumePending2faToken,
  consumeRecoveryToken,
  createPending2faToken,
  createRecoveryToken,
  createSession,
  generateTotpSecret,
  getClientIp,
  hashSecret,
  isSafeExternalUrl,
  recordLoginAttempt,
  requireAuth,
  requireRole,
  saveValidatedDataUrlMedia,
  setSessionCookie,
  verifyPin,
  verifySecretScrypt,
  verifyTotpCode,
  type AuthedRequest,
} from './server/security.ts';
import { runCmsAiAssist, type AiAssistTask } from './server/ai.ts';
import type { AdminRole, BackupRecordPublic, EnquiryStatus, MediaAsset } from './src/types/cms.ts';

const PORT = 3000;

const enquirySchema = z.object({
  formId: z.string().max(64).optional().default('form_quotation'),
  name: z.string().trim().min(1).max(120),
  phone: z.string().trim().min(3).max(40),
  email: z.string().trim().max(120).optional().default(''),
  preferredLanguage: z.string().trim().max(60).optional().default('English'),
  serviceCategory: z.string().trim().max(100).optional().default('Business Website Studio'),
  businessName: z.string().trim().max(120).optional().default(''),
  budgetRange: z.string().trim().max(80).optional().default('Custom Quotation'),
  targetDate: z.string().trim().max(40).optional().default(''),
  referenceLink: z.string().trim().max(300).optional().default(''),
  brief: z.string().trim().min(2).max(2000),
});

function createBackupEntry(
  db: ReturnType<typeof getDb>,
  type: 'auto' | 'manual',
  scope: BackupRecordPublic['scope'],
  protectedLastValid = false
) {
  const snapshotObj =
    scope === 'db'
      ? { pages: db.pages, categories: db.categories, domainItems: db.domainItems, forms: db.forms }
      : scope === 'media'
        ? { media: db.media, backgrounds: db.backgrounds, logo: db.logo }
        : scope === 'settings'
          ? { site: db.site, theme: db.theme, seoAeoGeo: db.seoAeoGeo }
          : {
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
            };

  const snapshotJson = JSON.stringify(snapshotObj);
  const checksum = crypto.createHash('sha256').update(snapshotJson).digest('hex').slice(0, 16);
  const entry = {
    id: `bkp_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`,
    createdAt: new Date().toISOString(),
    type,
    scope,
    checksum,
    sizeBytes: Buffer.byteLength(snapshotJson, 'utf8'),
    verified: true,
    protectedLastValid,
    snapshotJson,
  };
  db.backups.unshift(entry);
  if (db.backups.length > 30) {
    // Keep protected backups intact
    const protectedOnes = db.backups.filter((b) => b.protectedLastValid);
    const others = db.backups.filter((b) => !b.protectedLastValid).slice(0, 24);
    db.backups = [...others, ...protectedOnes].sort((a, b) =>
      b.createdAt.localeCompare(a.createdAt)
    );
  }
  return entry;
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '35mb' }));

  // Basic security headers (never set X-Frame-Options because AI Studio runs in iframe)
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  // Static uploads route with path-traversal protection
  app.get('/uploads/:file', (req: Request, res: Response) => {
    const safeName = path.basename(req.params.file || '');
    const fullPath = path.join(UPLOADS_DIR, safeName);
    if (!fullPath.startsWith(UPLOADS_DIR) || !fs.existsSync(fullPath)) {
      res.status(404).end();
      return;
    }
    res.sendFile(fullPath);
  });

  // Dynamic SEO Sitemap & Robots
  app.get('/sitemap.xml', (req: Request, res: Response) => {
    const db = getDb();
    if (!db.seoAeoGeo.sitemapEnabled) {
      res.status(404).type('text/plain').send('Sitemap disabled');
      return;
    }
    const base =
      db.seoAeoGeo.canonicalBase?.replace(/\/$/, '') ||
      `${req.protocol}://${req.get('host') || 'localhost:3000'}`;
    const urls = db.pages
      .filter((p) => !p.deletedAt && p.status === 'published' && p.seo.indexingEnabled)
      .map((p) => {
        const loc = `${base}${p.slug === '/' ? '/' : `/${p.slug.replace(/^\//, '')}`}`;
        return `  <url><loc>${loc}</loc><changefreq>weekly</changefreq></url>`;
      })
      .join('\n');
    res
      .type('application/xml')
      .send(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>`);
  });

  app.get('/robots.txt', (_req: Request, res: Response) => {
    const db = getDb();
    res.type('text/plain').send(db.seoAeoGeo.robotsTxt || 'User-agent: *\nAllow: /\nDisallow: /admin');
  });

  // ================= PUBLIC APIs =================
  app.get('/api/public/site', (_req: Request, res: Response) => {
    const db = getDb();
    res.json(toPublicSitePayload(db));
  });

  app.post('/api/public/enquiries', (req: Request, res: Response) => {
    const parsed = enquirySchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Please complete all required enquiry fields.' });
      return;
    }
    const data = parsed.data;
    if (data.referenceLink && !isSafeExternalUrl(data.referenceLink)) {
      res.status(400).json({ error: 'Reference link must be a valid public http(s) URL.' });
      return;
    }

    const db = getDb();
    const summaryText = [
      'AAC Royal Art Creation — Project Enquiry',
      '----------------------------------------',
      `Name: ${data.name}`,
      `Phone / WhatsApp: ${data.phone}`,
      `Email: ${data.email || '—'}`,
      `Preferred Language: ${data.preferredLanguage}`,
      `Service Category: ${data.serviceCategory}`,
      `Business / Couple: ${data.businessName || '—'}`,
      `Estimated Budget: ${data.budgetRange || 'Custom'}`,
      `Target Launch Date: ${data.targetDate || 'Flexible'}`,
      `Reference Link: ${data.referenceLink || 'None'}`,
      `Brief: ${data.brief}`,
    ].join('\n');

    const msg = {
      id: `enq_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`,
      createdAt: new Date().toISOString(),
      formId: data.formId,
      name: data.name,
      phone: data.phone,
      email: data.email,
      preferredLanguage: data.preferredLanguage,
      serviceCategory: data.serviceCategory,
      businessName: data.businessName,
      budgetRange: data.budgetRange,
      targetDate: data.targetDate,
      referenceLink: data.referenceLink,
      brief: data.brief,
      status: 'New' as EnquiryStatus,
      summaryText,
    };
    db.messages.unshift(msg);
    persistDb(db);
    res.status(201).json({ ok: true, id: msg.id, summaryText });
  });

  app.post('/api/public/track', (req: Request, res: Response) => {
    const db = getDb();
    const pathVal = String(req.body?.path || '/').slice(0, 80);
    const deviceRaw = String(req.body?.device || 'desktop');
    const sourceRaw = String(req.body?.source || 'Direct').slice(0, 50);

    db.analytics.totalVisits += 1;
    db.analytics.pageViews[pathVal] = (db.analytics.pageViews[pathVal] || 0) + 1;
    if (deviceRaw === 'mobile') db.analytics.devices.mobile += 1;
    else if (deviceRaw === 'tablet') db.analytics.devices.tablet += 1;
    else db.analytics.devices.desktop += 1;
    db.analytics.sources[sourceRaw] = (db.analytics.sources[sourceRaw] || 0) + 1;
    db.analytics.recentEvents.unshift({
      timestamp: new Date().toISOString(),
      path: pathVal,
      device: deviceRaw,
      source: sourceRaw,
    });
    if (db.analytics.recentEvents.length > 60) {
      db.analytics.recentEvents = db.analytics.recentEvents.slice(0, 60);
    }
    persistDb(db);
    res.json({ ok: true });
  });

  // ================= AUTH APIs =================
  app.post('/api/auth/login', (req: Request, res: Response) => {
    const ip = getClientIp(req);
    const rl = checkLoginRateLimit(ip);
    if (!rl.allowed) {
      res.status(429).json({
        error: `Too many failed attempts. Try again in ${Math.ceil(rl.retryAfterSec / 60)} minutes.`,
      });
      return;
    }

    const db = getDb();
    const pin = typeof req.body?.pin === 'string' ? req.body.pin : '';
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';

    let actor = 'Master Owner';
    let role: AdminRole = 'master_admin';
    let verified = false;

    if (email) {
      const user = db.security.staffUsers.find(
        (u) => u.email.toLowerCase() === email && u.isActive
      );
      if (user && verifySecretScrypt(pin, user.passwordSalt, user.passwordHash)) {
        verified = true;
        actor = user.email;
        role = user.role;
      } else if (user && user.role === 'master_admin' && verifyPin(pin, db)) {
        verified = true;
        actor = user.email;
        role = 'master_admin';
      }
    } else if (verifyPin(pin, db)) {
      verified = true;
    }

    if (!verified) {
      recordLoginAttempt(ip, false, 'Invalid PIN', db);
      persistDb(db);
      res.status(401).json({ error: 'Access denied.' });
      return;
    }

    if (db.security.twoFactorEnabled && db.security.totpSecret) {
      const pendingToken = createPending2faToken(actor, role);
      res.json({ requires2fa: true, pendingToken });
      return;
    }

    recordLoginAttempt(ip, true, 'Authenticated', db);
    const { rawToken, session } = createSession(db, actor, role, req);
    persistDb(db);
    setSessionCookie(res, rawToken);
    res.json({
      authenticated: true,
      token: rawToken,
      actor: session.actor,
      role: session.role,
    });
  });

  app.post('/api/auth/verify-2fa', (req: Request, res: Response) => {
    const ip = getClientIp(req);
    const rl = checkLoginRateLimit(ip);
    if (!rl.allowed) {
      res.status(429).json({ error: 'Rate limit active. Please wait.' });
      return;
    }
    const db = getDb();
    const pendingToken = String(req.body?.pendingToken || '');
    const code = String(req.body?.code || '');
    const pending = consumePending2faToken(pendingToken);
    if (!pending || !verifyTotpCode(db.security.totpSecret, code)) {
      recordLoginAttempt(ip, false, 'Invalid 2FA code', db);
      persistDb(db);
      res.status(401).json({ error: 'Verification failed.' });
      return;
    }

    recordLoginAttempt(ip, true, 'Authenticated with 2FA', db);
    const { rawToken, session } = createSession(db, pending.actor, pending.role, req);
    persistDb(db);
    setSessionCookie(res, rawToken);
    res.json({
      authenticated: true,
      token: rawToken,
      actor: session.actor,
      role: session.role,
    });
  });

  app.get('/api/auth/session', (req: AuthedRequest, res: Response) => {
    const session = authenticateRequest(req);
    if (!session) {
      res.json({ authenticated: false });
      return;
    }
    res.json({
      authenticated: true,
      actor: session.actor,
      role: session.role,
      expiresAt: session.expiresAt,
    });
  });

  app.post('/api/auth/logout', (req: AuthedRequest, res: Response) => {
    const session = authenticateRequest(req);
    if (session) {
      const db = getDb();
      db.security.activeSessions = db.security.activeSessions.filter((s) => s.id !== session.id);
      persistDb(db);
    }
    clearSessionCookie(res);
    res.json({ ok: true });
  });

  app.post('/api/auth/recover/request', (req: Request, res: Response) => {
    const db = getDb();
    const email = String(req.body?.email || '').trim().toLowerCase();
    const configuredEmail =
      (process.env.MASTER_ADMIN_EMAIL || db.security.staffUsers[0]?.email || '').toLowerCase();
    if (!email || email !== configuredEmail) {
      // Do not leak account existence
      res.json({ ok: true, message: 'If that owner email matches records, a recovery step has been logged.' });
      return;
    }
    const rawToken = createRecoveryToken(db);
    persistDb(db);
    // Log server-side only (never sent to frontend logs or browser storage in plain sight unless owner checks server console)
    console.info(`[AAC Recovery Token for ${configuredEmail}]: ${rawToken}`);
    res.json({
      ok: true,
      message: 'Recovery code generated on the server console for the owner email.',
    });
  });

  app.post('/api/auth/recover/confirm', (req: Request, res: Response) => {
    const db = getDb();
    const token = String(req.body?.token || '');
    const newPin = String(req.body?.newPin || '').trim();
    if (newPin.length < 4 || newPin.length > 64) {
      res.status(400).json({ error: 'New PIN must be between 4 and 64 characters.' });
      return;
    }
    if (!consumeRecoveryToken(db, token)) {
      res.status(400).json({ error: 'Invalid or expired recovery token.' });
      return;
    }
    const { salt, hash } = hashSecret(newPin);
    db.security.pinSalt = salt;
    db.security.pinHash = hash;
    db.security.activeSessions = [];
    recordVersion(db, 'Recovery Flow', 'security', 'pin', 'recover_pin', 'Reset Admin PIN via owner recovery', null, null);
    persistDb(db);
    res.json({ ok: true });
  });

  // ================= PROTECTED ADMIN APIs =================
  app.get('/api/admin/state', requireAuth, (req: AuthedRequest, res: Response) => {
    const db = getDb();
    res.json(toAdminStatePayload(db, req.adminSession!.id));
  });

  app.put(
    '/api/admin/site',
    requireAuth,
    requireRole(['master_admin', 'editor']),
    (req: AuthedRequest, res: Response) => {
      const db = getDb();
      const before = structuredClone(db.site);
      db.site = { ...db.site, ...req.body };
      recordVersion(db, req.adminSession!.actor, 'site', db.site.id, 'update_site', 'Updated website settings & archetype', before, db.site);
      persistDb(db);
      res.json(toAdminStatePayload(db, req.adminSession!.id));
    }
  );

  app.put(
    '/api/admin/theme',
    requireAuth,
    requireRole(['master_admin', 'editor']),
    (req: AuthedRequest, res: Response) => {
      const db = getDb();
      const before = structuredClone(db.theme);
      db.theme = {
        ...db.theme,
        ...req.body,
        tokens: { ...db.theme.tokens, ...(req.body?.tokens || {}) },
        header: { ...db.theme.header, ...(req.body?.header || {}) },
        footer: { ...db.theme.footer, ...(req.body?.footer || {}) },
      };
      recordVersion(db, req.adminSession!.actor, 'theme', 'theme_main', 'update_theme', 'Updated theme, glow & animation design tokens', before, db.theme);
      persistDb(db);
      res.json(toAdminStatePayload(db, req.adminSession!.id));
    }
  );

  app.put(
    '/api/admin/logo',
    requireAuth,
    requireRole(['master_admin', 'editor', 'media_manager']),
    (req: AuthedRequest, res: Response) => {
      const db = getDb();
      const before = structuredClone(db.logo);
      db.logo = { ...db.logo, ...req.body };
      recordVersion(db, req.adminSession!.actor, 'logo', 'logo_main', 'update_logo', 'Updated brand logo & mark settings', before, db.logo);
      persistDb(db);
      res.json(toAdminStatePayload(db, req.adminSession!.id));
    }
  );

  app.put(
    '/api/admin/backgrounds',
    requireAuth,
    requireRole(['master_admin', 'editor', 'media_manager']),
    (req: AuthedRequest, res: Response) => {
      const db = getDb();
      const before = structuredClone(db.backgrounds);
      if (Array.isArray(req.body?.backgrounds)) {
        db.backgrounds = req.body.backgrounds;
      } else if (req.body?.id) {
        const idx = db.backgrounds.findIndex((b) => b.id === req.body.id);
        if (idx >= 0) db.backgrounds[idx] = { ...db.backgrounds[idx], ...req.body };
        else db.backgrounds.push(req.body);
      }
      recordVersion(db, req.adminSession!.actor, 'backgrounds', 'bg_all', 'update_backgrounds', 'Updated website background layers', before, db.backgrounds);
      persistDb(db);
      res.json(toAdminStatePayload(db, req.adminSession!.id));
    }
  );

  // Media Upload / Replace / Crop Metadata / Version Restore / Delete
  app.post(
    '/api/admin/media/upload',
    requireAuth,
    requireRole(['master_admin', 'editor', 'media_manager']),
    (req: AuthedRequest, res: Response) => {
      try {
        const db = getDb();
        const type = req.body?.type === 'video' ? 'video' : 'image';
        const title = String(req.body?.title || 'Uploaded Asset').slice(0, 120);
        const category = String(req.body?.category || 'General').slice(0, 60);
        const dataUrl = String(req.body?.dataUrl || '');
        const replaceId = typeof req.body?.replaceId === 'string' ? req.body.replaceId : '';

        const saved = saveValidatedDataUrlMedia(dataUrl, type);
        const nowIso = new Date().toISOString();

        if (replaceId) {
          const existing = db.media.find((m) => m.id === replaceId);
          if (existing) {
            const before = structuredClone(existing);
            existing.currentVersion += 1;
            existing.versions.unshift({
              version: existing.currentVersion,
              url: saved.url,
              updatedAt: nowIso,
              note: `Replaced via Admin (${saved.mimeType})`,
            });
            existing.url = saved.url;
            existing.mobileUrl = saved.url;
            existing.mimeType = saved.mimeType;
            existing.bytes = saved.bytes;
            recordVersion(db, req.adminSession!.actor, 'media', existing.id, 'replace_media', `Replaced media "${existing.title}"`, before, existing);
            persistDb(db);
            res.json(toAdminStatePayload(db, req.adminSession!.id));
            return;
          }
        }

        const newAsset: MediaAsset = {
          id: `media_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`,
          type,
          title,
          category,
          url: saved.url,
          mobileUrl: saved.url,
          mimeType: saved.mimeType,
          bytes: saved.bytes,
          width: Number(req.body?.width) || 1200,
          height: Number(req.body?.height) || 800,
          aspectRatio: String(req.body?.aspectRatio || '16:9'),
          focalX: Number(req.body?.focalX) || 50,
          focalY: Number(req.body?.focalY) || 50,
          alt: {
            en: String(req.body?.altEn || title),
            ta: String(req.body?.altTa || title),
            si: String(req.body?.altSi || title),
          },
          autoplay: Boolean(req.body?.autoplay ?? false),
          muted: Boolean(req.body?.muted ?? true),
          loop: Boolean(req.body?.loop ?? true),
          posterUrl: String(req.body?.posterUrl || ''),
          currentVersion: 1,
          versions: [
            {
              version: 1,
              url: saved.url,
              updatedAt: nowIso,
              note: 'Initial upload',
            },
          ],
        };
        db.media.unshift(newAsset);
        recordVersion(db, req.adminSession!.actor, 'media', newAsset.id, 'upload_media', `Uploaded ${type} "${title}"`, null, newAsset);
        persistDb(db);
        res.status(201).json(toAdminStatePayload(db, req.adminSession!.id));
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Upload failed';
        res.status(400).json({ error: msg });
      }
    }
  );

  app.put(
    '/api/admin/media/:id',
    requireAuth,
    requireRole(['master_admin', 'editor', 'media_manager']),
    (req: AuthedRequest, res: Response) => {
      const db = getDb();
      const idx = db.media.findIndex((m) => m.id === req.params.id);
      if (idx === -1) {
        res.status(404).json({ error: 'Media asset not found' });
        return;
      }
      const before = structuredClone(db.media[idx]);
      const restoreVersion = Number(req.body?.restoreVersion || 0);
      if (restoreVersion > 0) {
        const foundVer = db.media[idx].versions.find((v) => v.version === restoreVersion);
        if (foundVer) {
          db.media[idx].url = foundVer.url;
          db.media[idx].mobileUrl = foundVer.url;
          db.media[idx].currentVersion = foundVer.version;
        }
      } else {
        db.media[idx] = { ...db.media[idx], ...req.body };
      }
      recordVersion(db, req.adminSession!.actor, 'media', db.media[idx].id, 'update_media', `Updated media "${db.media[idx].title}"`, before, db.media[idx]);
      persistDb(db);
      res.json(toAdminStatePayload(db, req.adminSession!.id));
    }
  );

  app.delete(
    '/api/admin/media/:id',
    requireAuth,
    requireRole(['master_admin', 'media_manager']),
    (req: AuthedRequest, res: Response) => {
      const db = getDb();
      const target = db.media.find((m) => m.id === req.params.id);
      if (!target) {
        res.status(404).json({ error: 'Media asset not found' });
        return;
      }
      db.media = db.media.filter((m) => m.id !== req.params.id);
      recordVersion(db, req.adminSession!.actor, 'media', target.id, 'delete_media', `Deleted media "${target.title}"`, target, null);
      persistDb(db);
      res.json(toAdminStatePayload(db, req.adminSession!.id));
    }
  );

  // Pages & Sections Manager
  app.put(
    '/api/admin/pages',
    requireAuth,
    requireRole(['master_admin', 'editor']),
    (req: AuthedRequest, res: Response) => {
      const db = getDb();
      const before = structuredClone(db.pages);
      if (Array.isArray(req.body?.pages)) {
        db.pages = req.body.pages;
      }
      recordVersion(db, req.adminSession!.actor, 'pages', 'all', 'update_pages', 'Updated pages, sections & layout order', before, db.pages);
      persistDb(db);
      res.json(toAdminStatePayload(db, req.adminSession!.id));
    }
  );

  app.post(
    '/api/admin/pages',
    requireAuth,
    requireRole(['master_admin', 'editor']),
    (req: AuthedRequest, res: Response) => {
      const db = getDb();
      const page = req.body;
      if (!page?.id) {
        page.id = `page_${Date.now()}`;
      }
      db.pages.push(page);
      recordVersion(db, req.adminSession!.actor, 'pages', page.id, 'create_page', `Created page "${page.slug || page.id}"`, null, page);
      persistDb(db);
      res.status(201).json(toAdminStatePayload(db, req.adminSession!.id));
    }
  );

  // Categories Manager
  app.put(
    '/api/admin/categories',
    requireAuth,
    requireRole(['master_admin', 'editor']),
    (req: AuthedRequest, res: Response) => {
      const db = getDb();
      const before = structuredClone(db.categories);
      if (Array.isArray(req.body?.categories)) {
        db.categories = req.body.categories;
      }
      recordVersion(db, req.adminSession!.actor, 'categories', 'all', 'update_categories', 'Updated categories hierarchy', before, db.categories);
      persistDb(db);
      res.json(toAdminStatePayload(db, req.adminSession!.id));
    }
  );

  // Domain Items (Services, Products, Portfolio, Blog, Gallery, Pricing, QR, FAQ, Rooms, Menu, Courses, Tours, Booking)
  app.put(
    '/api/admin/domain-items',
    requireAuth,
    requireRole(['master_admin', 'editor']),
    (req: AuthedRequest, res: Response) => {
      const db = getDb();
      const before = structuredClone(db.domainItems);
      if (Array.isArray(req.body?.domainItems)) {
        db.domainItems = req.body.domainItems;
      }
      recordVersion(db, req.adminSession!.actor, 'domainItems', 'all', 'update_domain_items', 'Updated catalog / content items', before, db.domainItems);
      persistDb(db);
      res.json(toAdminStatePayload(db, req.adminSession!.id));
    }
  );

  // Forms Manager
  app.put(
    '/api/admin/forms',
    requireAuth,
    requireRole(['master_admin', 'editor']),
    (req: AuthedRequest, res: Response) => {
      const db = getDb();
      const before = structuredClone(db.forms);
      if (Array.isArray(req.body?.forms)) {
        db.forms = req.body.forms;
      }
      recordVersion(db, req.adminSession!.actor, 'forms', 'all', 'update_forms', 'Updated quotation & contact form builder', before, db.forms);
      persistDb(db);
      res.json(toAdminStatePayload(db, req.adminSession!.id));
    }
  );

  // Customer Messages Inbox
  app.patch(
    '/api/admin/messages/:id',
    requireAuth,
    requireRole(['master_admin', 'editor']),
    (req: AuthedRequest, res: Response) => {
      const db = getDb();
      const msg = db.messages.find((m) => m.id === req.params.id);
      if (!msg) {
        res.status(404).json({ error: 'Message not found' });
        return;
      }
      const allowedStatuses: EnquiryStatus[] = ['New', 'Reviewed', 'Quoted', 'Archived'];
      if (allowedStatuses.includes(req.body?.status)) {
        msg.status = req.body.status;
      }
      persistDb(db);
      res.json(toAdminStatePayload(db, req.adminSession!.id));
    }
  );

  app.delete(
    '/api/admin/messages/:id',
    requireAuth,
    requireRole(['master_admin', 'editor']),
    (req: AuthedRequest, res: Response) => {
      const db = getDb();
      db.messages = db.messages.filter((m) => m.id !== req.params.id);
      persistDb(db);
      res.json(toAdminStatePayload(db, req.adminSession!.id));
    }
  );

  app.delete(
    '/api/admin/messages',
    requireAuth,
    requireRole(['master_admin']),
    (req: AuthedRequest, res: Response) => {
      const db = getDb();
      db.messages = [];
      persistDb(db);
      res.json(toAdminStatePayload(db, req.adminSession!.id));
    }
  );

  // SEO / AEO / GEO Manager
  app.put(
    '/api/admin/seo',
    requireAuth,
    requireRole(['master_admin', 'editor']),
    (req: AuthedRequest, res: Response) => {
      const db = getDb();
      const before = structuredClone(db.seoAeoGeo);
      db.seoAeoGeo = { ...db.seoAeoGeo, ...req.body };
      recordVersion(db, req.adminSession!.actor, 'seoAeoGeo', 'seo', 'update_seo', 'Updated SEO, AEO & GEO settings', before, db.seoAeoGeo);
      persistDb(db);
      res.json(toAdminStatePayload(db, req.adminSession!.id));
    }
  );

  // Broken Link Checker (SSRF-safe)
  app.post(
    '/api/admin/analytics/check-links',
    requireAuth,
    async (req: AuthedRequest, res: Response) => {
      const db = getDb();
      const urls = new Set<string>();
      for (const item of db.domainItems) {
        if (item.url && isSafeExternalUrl(item.url)) {
          urls.add(item.url);
        }
      }
      const results = [];
      for (const url of urls) {
        try {
          const controller = new AbortController();
          const timer = setTimeout(() => controller.abort(), 4500);
          const resp = await fetch(url, { method: 'HEAD', signal: controller.signal });
          clearTimeout(timer);
          results.push({
            url,
            status: String(resp.status),
            ok: resp.ok || resp.status === 405,
            checkedAt: new Date().toISOString(),
          });
        } catch {
          results.push({
            url,
            status: 'Timeout/Unreachable',
            ok: false,
            checkedAt: new Date().toISOString(),
          });
        }
      }
      db.analytics.brokenLinks = results;
      persistDb(db);
      res.json(toAdminStatePayload(db, req.adminSession!.id));
    }
  );

  // Version History Undo / Redo / Restore
  app.post(
    '/api/admin/version/undo',
    requireAuth,
    requireRole(['master_admin', 'editor']),
    (req: AuthedRequest, res: Response) => {
      const db = getDb();
      const latest = db.versionHistory.find((v) => v.snapshotBefore !== null);
      if (!latest) {
        res.status(400).json({ error: 'No reversible snapshot available.' });
        return;
      }
      // Create an automatic safety backup before undo
      createBackupEntry(db, 'auto', 'full', false);
      if (latest.entityType === 'site' && latest.snapshotBefore) {
        db.site = latest.snapshotBefore as typeof db.site;
      } else if (latest.entityType === 'theme' && latest.snapshotBefore) {
        db.theme = latest.snapshotBefore as typeof db.theme;
      } else if (latest.entityType === 'logo' && latest.snapshotBefore) {
        db.logo = latest.snapshotBefore as typeof db.logo;
      } else if (latest.entityType === 'backgrounds' && latest.snapshotBefore) {
        db.backgrounds = latest.snapshotBefore as typeof db.backgrounds;
      } else if (latest.entityType === 'pages' && latest.snapshotBefore) {
        db.pages = latest.snapshotBefore as typeof db.pages;
      } else if (latest.entityType === 'categories' && latest.snapshotBefore) {
        db.categories = latest.snapshotBefore as typeof db.categories;
      } else if (latest.entityType === 'domainItems' && latest.snapshotBefore) {
        db.domainItems = latest.snapshotBefore as typeof db.domainItems;
      } else if (latest.entityType === 'forms' && latest.snapshotBefore) {
        db.forms = latest.snapshotBefore as typeof db.forms;
      } else if (latest.entityType === 'seoAeoGeo' && latest.snapshotBefore) {
        db.seoAeoGeo = latest.snapshotBefore as typeof db.seoAeoGeo;
      }
      db.versionHistory = db.versionHistory.filter((v) => v.id !== latest.id);
      db.redoStack.unshift(latest);
      persistDb(db);
      res.json(toAdminStatePayload(db, req.adminSession!.id));
    }
  );

  app.post(
    '/api/admin/version/redo',
    requireAuth,
    requireRole(['master_admin', 'editor']),
    (req: AuthedRequest, res: Response) => {
      const db = getDb();
      const item = db.redoStack.shift();
      if (!item || !item.snapshotAfter) {
        res.status(400).json({ error: 'Nothing to redo.' });
        return;
      }
      if (item.entityType === 'site') db.site = item.snapshotAfter as typeof db.site;
      else if (item.entityType === 'theme') db.theme = item.snapshotAfter as typeof db.theme;
      else if (item.entityType === 'logo') db.logo = item.snapshotAfter as typeof db.logo;
      else if (item.entityType === 'backgrounds') db.backgrounds = item.snapshotAfter as typeof db.backgrounds;
      else if (item.entityType === 'pages') db.pages = item.snapshotAfter as typeof db.pages;
      else if (item.entityType === 'categories') db.categories = item.snapshotAfter as typeof db.categories;
      else if (item.entityType === 'domainItems') db.domainItems = item.snapshotAfter as typeof db.domainItems;
      else if (item.entityType === 'forms') db.forms = item.snapshotAfter as typeof db.forms;
      else if (item.entityType === 'seoAeoGeo') db.seoAeoGeo = item.snapshotAfter as typeof db.seoAeoGeo;

      db.versionHistory.unshift(item);
      persistDb(db);
      res.json(toAdminStatePayload(db, req.adminSession!.id));
    }
  );

  // Backups & Restore
  app.post(
    '/api/admin/backups',
    requireAuth,
    requireRole(['master_admin', 'editor']),
    (req: AuthedRequest, res: Response) => {
      const db = getDb();
      const scope = (['full', 'db', 'media', 'settings'].includes(req.body?.scope)
        ? req.body.scope
        : 'full') as BackupRecordPublic['scope'];
      createBackupEntry(db, 'manual', scope, false);
      persistDb(db);
      res.status(201).json(toAdminStatePayload(db, req.adminSession!.id));
    }
  );

  app.post(
    '/api/admin/backups/:id/restore',
    requireAuth,
    requireRole(['master_admin']),
    (req: AuthedRequest, res: Response) => {
      const db = getDb();
      const bkp = db.backups.find((b) => b.id === req.params.id);
      if (!bkp) {
        res.status(404).json({ error: 'Backup not found' });
        return;
      }
      const checksumCheck = crypto
        .createHash('sha256')
        .update(bkp.snapshotJson)
        .digest('hex')
        .slice(0, 16);
      if (checksumCheck !== bkp.checksum) {
        res.status(400).json({ error: 'Backup checksum verification failed.' });
        return;
      }
      // Save automatic pre-restore backup
      createBackupEntry(db, 'auto', 'full', false);
      const parsed = JSON.parse(bkp.snapshotJson);
      if (parsed.site) db.site = parsed.site;
      if (parsed.theme) db.theme = parsed.theme;
      if (parsed.logo) db.logo = parsed.logo;
      if (parsed.backgrounds) db.backgrounds = parsed.backgrounds;
      if (parsed.media) db.media = parsed.media;
      if (parsed.pages) db.pages = parsed.pages;
      if (parsed.categories) db.categories = parsed.categories;
      if (parsed.domainItems) db.domainItems = parsed.domainItems;
      if (parsed.forms) db.forms = parsed.forms;
      if (parsed.seoAeoGeo) db.seoAeoGeo = parsed.seoAeoGeo;

      recordVersion(db, req.adminSession!.actor, 'backup', bkp.id, 'restore_backup', `Restored ${bkp.scope} backup (${bkp.id})`, null, null);
      persistDb(db);
      res.json(toAdminStatePayload(db, req.adminSession!.id));
    }
  );

  app.delete(
    '/api/admin/backups/:id',
    requireAuth,
    requireRole(['master_admin']),
    (req: AuthedRequest, res: Response) => {
      const db = getDb();
      const target = db.backups.find((b) => b.id === req.params.id);
      if (!target) {
        res.status(404).json({ error: 'Backup not found' });
        return;
      }
      if (target.protectedLastValid || db.backups.length <= 1) {
        res.status(400).json({ error: 'Cannot delete the protected last valid restore backup.' });
        return;
      }
      db.backups = db.backups.filter((b) => b.id !== req.params.id);
      persistDb(db);
      res.json(toAdminStatePayload(db, req.adminSession!.id));
    }
  );

  // Security Centre & User Management
  app.post(
    '/api/admin/security/change-pin',
    requireAuth,
    requireRole(['master_admin']),
    (req: AuthedRequest, res: Response) => {
      const db = getDb();
      const currentPin = String(req.body?.currentPin || '');
      const newPin = String(req.body?.newPin || '').trim();
      if (!verifyPin(currentPin, db)) {
        res.status(400).json({ error: 'Current PIN is incorrect.' });
        return;
      }
      if (newPin.length < 4 || newPin.length > 64) {
        res.status(400).json({ error: 'New PIN must be 4–64 characters.' });
        return;
      }
      const { salt, hash } = hashSecret(newPin);
      db.security.pinSalt = salt;
      db.security.pinHash = hash;
      recordVersion(db, req.adminSession!.actor, 'security', 'pin', 'change_pin', 'Updated Master Admin PIN', null, null);
      persistDb(db);
      res.json(toAdminStatePayload(db, req.adminSession!.id));
    }
  );

  app.post(
    '/api/admin/security/2fa/setup',
    requireAuth,
    requireRole(['master_admin']),
    (req: AuthedRequest, res: Response) => {
      const db = getDb();
      const secret = generateTotpSecret();
      db.security.totpSecret = secret;
      persistDb(db);
      res.json({
        secret,
        otpAuthUri: buildOtpAuthUri(secret, req.adminSession!.actor),
      });
    }
  );

  app.post(
    '/api/admin/security/2fa/toggle',
    requireAuth,
    requireRole(['master_admin']),
    (req: AuthedRequest, res: Response) => {
      const db = getDb();
      const enable = Boolean(req.body?.enable);
      if (enable) {
        const code = String(req.body?.code || '');
        if (!verifyTotpCode(db.security.totpSecret, code)) {
          res.status(400).json({ error: 'Invalid 6-digit authenticator code.' });
          return;
        }
        db.security.twoFactorEnabled = true;
      } else {
        db.security.twoFactorEnabled = false;
      }
      persistDb(db);
      res.json(toAdminStatePayload(db, req.adminSession!.id));
    }
  );

  app.put(
    '/api/admin/security/settings',
    requireAuth,
    requireRole(['master_admin']),
    (req: AuthedRequest, res: Response) => {
      const db = getDb();
      if (typeof req.body?.idleTimeoutMinutes === 'number') {
        db.security.idleTimeoutMinutes = Math.min(240, Math.max(5, req.body.idleTimeoutMinutes));
      }
      persistDb(db);
      res.json(toAdminStatePayload(db, req.adminSession!.id));
    }
  );

  app.delete(
    '/api/admin/security/sessions/:id',
    requireAuth,
    requireRole(['master_admin']),
    (req: AuthedRequest, res: Response) => {
      const db = getDb();
      db.security.activeSessions = db.security.activeSessions.filter((s) => s.id !== req.params.id);
      persistDb(db);
      res.json(toAdminStatePayload(db, req.adminSession!.id));
    }
  );

  app.post(
    '/api/admin/security/users',
    requireAuth,
    requireRole(['master_admin']),
    (req: AuthedRequest, res: Response) => {
      const db = getDb();
      const email = String(req.body?.email || '').trim().toLowerCase();
      const role = (['master_admin', 'editor', 'media_manager', 'viewer'].includes(req.body?.role)
        ? req.body.role
        : 'editor') as AdminRole;
      const pin = String(req.body?.pin || '').trim();
      if (!email || !email.includes('@') || pin.length < 4) {
        res.status(400).json({ error: 'Valid email and PIN (4+ chars) are required.' });
        return;
      }
      if (db.security.staffUsers.some((u) => u.email.toLowerCase() === email)) {
        res.status(409).json({ error: 'Staff email already exists.' });
        return;
      }
      const { salt, hash } = hashSecret(pin);
      db.security.staffUsers.push({
        id: `usr_${Date.now()}_${crypto.randomBytes(2).toString('hex')}`,
        email,
        role,
        passwordHash: hash,
        passwordSalt: salt,
        isActive: true,
        createdAt: new Date().toISOString(),
      });
      recordVersion(db, req.adminSession!.actor, 'user', email, 'add_user', `Added staff user ${email} (${role})`, null, null);
      persistDb(db);
      res.status(201).json(toAdminStatePayload(db, req.adminSession!.id));
    }
  );

  app.delete(
    '/api/admin/security/users/:id',
    requireAuth,
    requireRole(['master_admin']),
    (req: AuthedRequest, res: Response) => {
      const db = getDb();
      if (req.params.id === 'usr_master') {
        res.status(400).json({ error: 'Cannot remove primary owner account.' });
        return;
      }
      db.security.staffUsers = db.security.staffUsers.filter((u) => u.id !== req.params.id);
      persistDb(db);
      res.json(toAdminStatePayload(db, req.adminSession!.id));
    }
  );

  // ================= AI ASSISTANT =================
  app.post(
    '/api/ai/assist',
    requireAuth,
    requireRole(['master_admin', 'editor']),
    async (req: AuthedRequest, res: Response) => {
      try {
        const task = (req.body?.task || 'write_content') as AiAssistTask;
        const language = (['en', 'ta', 'si'].includes(req.body?.language)
          ? req.body.language
          : 'en') as 'en' | 'ta' | 'si';
        const context = String(req.body?.context || '').slice(0, 4000);
        if (!context.trim()) {
          res.status(400).json({ error: 'Provide prompt context for the AI draft.' });
          return;
        }
        const result = await runCmsAiAssist({ task, language, context });
        res.json(result);
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'AI generation failed';
        res.status(500).json({ error: msg });
      }
    }
  );

  // ================= VITE / STATIC SERVING =================
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`AAC Royal Art Creation server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
