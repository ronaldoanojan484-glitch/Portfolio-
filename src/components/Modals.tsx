import React, { useEffect, useState } from 'react';
import { X, Copy, Check, KeyRound } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { AacStarIcon, ArrowRightIcon, ArrowUpRightIcon } from './Icons';
import type { LangPack, ServiceId } from '../data/i18n';
import type { FormConfig } from '../types/cms';
import { cmsApi, setMemoryBearerToken } from '../services/cmsApi';

interface RequestModalProps {
  open: boolean;
  onClose: () => void;
  t: LangPack;
  initialService?: string;
  initialBudget?: string;
  formConfig?: FormConfig;
  langCode?: 'en' | 'ta' | 'si';
}

export const RequestQuotationModal: React.FC<RequestModalProps> = ({
  open,
  onClose,
  t,
  initialService,
  initialBudget,
  formConfig,
  langCode = 'en',
}) => {
  const [submittedSummary, setSubmittedSummary] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [preferredLanguage, setPreferredLanguage] = useState('English');
  const [serviceCategory, setServiceCategory] = useState('Business Website Studio');
  const [businessName, setBusinessName] = useState('');
  const [budgetRange, setBudgetRange] = useState('LKR 10,000 – 25,000');
  const [targetDate, setTargetDate] = useState('');
  const [referenceLink, setReferenceLink] = useState('');
  const [brief, setBrief] = useState('');
  const [consent, setConsent] = useState(false);

  const enabledFields = formConfig?.enabledFields || [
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

  useEffect(() => {
    if (open) {
      setSubmittedSummary(null);
      setCopied(false);
      setSubmitError('');
      if (initialService) setServiceCategory(initialService);
      if (initialBudget) setBudgetRange(initialBudget);
    }
  }, [open, initialService, initialBudget]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setSubmitError('');
    try {
      const res = await cmsApi.submitEnquiry({
        formId: formConfig?.id || 'form_quotation',
        name: name.trim(),
        phone: phone.trim(),
        email: email.trim(),
        preferredLanguage,
        serviceCategory,
        businessName: businessName.trim(),
        budgetRange,
        targetDate,
        referenceLink: referenceLink.trim(),
        brief: brief.trim(),
      });
      setSubmittedSummary(res.summaryText);
      setName('');
      setPhone('');
      setEmail('');
      setBusinessName('');
      setTargetDate('');
      setReferenceLink('');
      setBrief('');
      setConsent(false);
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Submission failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopy = async () => {
    if (!submittedSummary) return;
    try {
      await navigator.clipboard.writeText(submittedSummary);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard failure
    }
  };

  const modalTitle = formConfig?.title?.[langCode] || t.modalTitle;
  const submitLabel = formConfig?.submitLabel?.[langCode] || t.fSubmit;
  const consentLabel = formConfig?.consentText?.[langCode] || t.fConsent;
  const disclaimerLabel = formConfig?.disclaimerText?.[langCode] || t.fDisclaimer;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[130] flex items-end sm:items-center justify-center p-2.5 sm:p-5 bg-[#0a0a0a]/55 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-heading"
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <motion.div
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            transition={{ duration: 0.25 }}
            className="relative w-full max-w-[38rem] max-h-[92dvh] overflow-y-auto rounded-3xl sm:rounded-[2rem] bg-white p-5 sm:p-8 shadow-2xl border border-[#e6e5e2] text-[#111111]"
          >
            <button
              type="button"
              onClick={onClose}
              className="sticky float-right top-0 z-10 w-10 h-10 grid place-items-center rounded-full bg-[#f1f0ee] text-[#111111]/75 hover:bg-[#e3e2df] transition-colors"
              aria-label={t.closeBtn}
            >
              <X className="w-4 h-4" />
            </button>

            {!submittedSummary ? (
              <div>
                <div className="mb-5 pr-12 flex flex-col gap-1.5">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#b15f2c]">
                    {t.modalEyebrow}
                  </span>
                  <h2 id="modal-heading" className="text-2xl sm:text-[1.75rem] font-semibold tracking-tight leading-tight">
                    {modalTitle}
                  </h2>
                </div>

                <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    {enabledFields.includes('name') && (
                      <label className="flex flex-col gap-1.5">
                        <span className="text-xs font-semibold text-[#111111]/70">{t.fName}</span>
                        <input
                          type="text"
                          required
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder={t.pName}
                          className="w-full min-h-[2.875rem] border border-[#e6e5e2] bg-[#f1f0ee]/60 rounded-[0.875rem] px-3.5 py-2.5 text-[0.9375rem] text-[#111111] focus:border-[#b15f2c] focus:bg-white outline-none"
                        />
                      </label>
                    )}
                    {enabledFields.includes('phone') && (
                      <label className="flex flex-col gap-1.5">
                        <span className="text-xs font-semibold text-[#111111]/70">{t.fPhone}</span>
                        <input
                          type="tel"
                          required
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="+94 7X XXX XXXX"
                          className="w-full min-h-[2.875rem] border border-[#e6e5e2] bg-[#f1f0ee]/60 rounded-[0.875rem] px-3.5 py-2.5 text-[0.9375rem] text-[#111111] focus:border-[#b15f2c] focus:bg-white outline-none"
                        />
                      </label>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    {enabledFields.includes('email') && (
                      <label className="flex flex-col gap-1.5">
                        <span className="text-xs font-semibold text-[#111111]/70">{t.fEmail}</span>
                        <input
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="you@company.com"
                          className="w-full min-h-[2.875rem] border border-[#e6e5e2] bg-[#f1f0ee]/60 rounded-[0.875rem] px-3.5 py-2.5 text-[0.9375rem] text-[#111111] focus:border-[#b15f2c] focus:bg-white outline-none"
                        />
                      </label>
                    )}
                    {enabledFields.includes('preferredLanguage') && (
                      <label className="flex flex-col gap-1.5">
                        <span className="text-xs font-semibold text-[#111111]/70">{t.fLang}</span>
                        <select
                          required
                          value={preferredLanguage}
                          onChange={(e) => setPreferredLanguage(e.target.value)}
                          className="w-full min-h-[2.875rem] border border-[#e6e5e2] bg-[#f1f0ee]/60 rounded-[0.875rem] px-3.5 py-2.5 text-[0.9375rem] text-[#111111] focus:border-[#b15f2c] focus:bg-white outline-none"
                        >
                          <option value="English">English</option>
                          <option value="Tamil (தமிழ்)">Tamil (தமிழ்)</option>
                          <option value="Sinhala (සිංහල)">Sinhala (සිංහල)</option>
                        </select>
                      </label>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    {enabledFields.includes('serviceCategory') && (
                      <label className="flex flex-col gap-1.5">
                        <span className="text-xs font-semibold text-[#111111]/70">{t.fService}</span>
                        <select
                          required
                          value={serviceCategory}
                          onChange={(e) => setServiceCategory(e.target.value)}
                          className="w-full min-h-[2.875rem] border border-[#e6e5e2] bg-[#f1f0ee]/60 rounded-[0.875rem] px-3.5 py-2.5 text-[0.9375rem] text-[#111111] focus:border-[#b15f2c] focus:bg-white outline-none"
                        >
                          <option value="Business Website Studio">Business Website Studio</option>
                          <option value="Wedding Website Studio">Wedding Website Studio</option>
                          <option value="Digital Wedding Card Studio">Digital Wedding Card Studio</option>
                          <option value="Wedding Website + Card">Wedding Website + Card</option>
                          <option value="Digital Identity & QR Studio">Digital Identity &amp; QR Studio</option>
                          <option value="Creative Design Studio">Creative Design Studio</option>
                          <option value="Advanced Digital Solutions">Advanced Digital Solutions</option>
                        </select>
                      </label>
                    )}
                    {enabledFields.includes('businessName') && (
                      <label className="flex flex-col gap-1.5">
                        <span className="text-xs font-semibold text-[#111111]/70">{t.fEntity}</span>
                        <input
                          type="text"
                          value={businessName}
                          onChange={(e) => setBusinessName(e.target.value)}
                          placeholder={t.pEntity}
                          className="w-full min-h-[2.875rem] border border-[#e6e5e2] bg-[#f1f0ee]/60 rounded-[0.875rem] px-3.5 py-2.5 text-[0.9375rem] text-[#111111] focus:border-[#b15f2c] focus:bg-white outline-none"
                        />
                      </label>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    {enabledFields.includes('budgetRange') && (
                      <label className="flex flex-col gap-1.5">
                        <span className="text-xs font-semibold text-[#111111]/70">{t.fBudget}</span>
                        <select
                          value={budgetRange}
                          onChange={(e) => setBudgetRange(e.target.value)}
                          className="w-full min-h-[2.875rem] border border-[#e6e5e2] bg-[#f1f0ee]/60 rounded-[0.875rem] px-3.5 py-2.5 text-[0.9375rem] text-[#111111] focus:border-[#b15f2c] focus:bg-white outline-none"
                        >
                          <option value="LKR 2,500 – 10,000">LKR 2,500 – 10,000</option>
                          <option value="LKR 10,000 – 25,000">LKR 10,000 – 25,000</option>
                          <option value="LKR 25,000 – 45,000">LKR 25,000 – 45,000</option>
                          <option value="LKR 45,000+">LKR 45,000+</option>
                          <option value="Custom Quotation">Custom Quotation</option>
                        </select>
                      </label>
                    )}
                    {enabledFields.includes('targetDate') && (
                      <label className="flex flex-col gap-1.5">
                        <span className="text-xs font-semibold text-[#111111]/70">{t.fDate}</span>
                        <input
                          type="date"
                          value={targetDate}
                          onChange={(e) => setTargetDate(e.target.value)}
                          className="w-full min-h-[2.875rem] border border-[#e6e5e2] bg-[#f1f0ee]/60 rounded-[0.875rem] px-3.5 py-2.5 text-[0.9375rem] text-[#111111] focus:border-[#b15f2c] focus:bg-white outline-none"
                        />
                      </label>
                    )}
                  </div>

                  {enabledFields.includes('referenceLink') && (
                    <label className="flex flex-col gap-1.5">
                      <span className="text-xs font-semibold text-[#111111]/70">{t.fRef}</span>
                      <input
                        type="url"
                        value={referenceLink}
                        onChange={(e) => setReferenceLink(e.target.value)}
                        placeholder="https://..."
                        className="w-full min-h-[2.875rem] border border-[#e6e5e2] bg-[#f1f0ee]/60 rounded-[0.875rem] px-3.5 py-2.5 text-[0.9375rem] text-[#111111] focus:border-[#b15f2c] focus:bg-white outline-none"
                      />
                    </label>
                  )}

                  {enabledFields.includes('brief') && (
                    <label className="flex flex-col gap-1.5">
                      <span className="text-xs font-semibold text-[#111111]/70">{t.fBrief}</span>
                      <textarea
                        rows={3}
                        required
                        value={brief}
                        onChange={(e) => setBrief(e.target.value)}
                        placeholder={t.pBrief}
                        className="w-full min-h-[5.5rem] border border-[#e6e5e2] bg-[#f1f0ee]/60 rounded-[0.875rem] px-3.5 py-2.5 text-[0.9375rem] text-[#111111] focus:border-[#b15f2c] focus:bg-white outline-none resize-y"
                      />
                    </label>
                  )}

                  <label className="flex items-start gap-2.5 text-xs text-[#111111]/80 leading-relaxed cursor-pointer">
                    <input
                      type="checkbox"
                      required
                      checked={consent}
                      onChange={(e) => setConsent(e.target.checked)}
                      className="w-4 h-4 mt-0.5 accent-[#b15f2c] shrink-0"
                    />
                    <span>{consentLabel}</span>
                  </label>

                  <div className="p-3 rounded-[0.875rem] bg-[#f9f5eb] border border-[#e6d7b8] text-xs text-[#111111]/80 leading-relaxed">
                    {disclaimerLabel}
                  </div>

                  {submitError && (
                    <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">
                      {submitError}
                    </div>
                  )}

                  <div className="mt-1 flex flex-wrap items-center justify-between gap-3">
                    <span className="text-xs text-[#6e6c67]">{t.fNote}</span>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="inline-flex items-center gap-3 min-h-[2.875rem] rounded-full bg-[#0a0a0a] text-white pl-5 pr-1.5 py-1.5 text-sm font-medium hover:bg-[#1e1e1e] transition-colors whitespace-nowrap shrink-0 disabled:opacity-60"
                    >
                      <span>{submitting ? 'Sending...' : submitLabel}</span>
                      <span className="w-9 h-9 grid place-items-center rounded-full bg-white text-[#0a0a0a]">
                        <ArrowUpRightIcon className="w-4 h-4" />
                      </span>
                    </button>
                  </div>
                </form>
              </div>
            ) : (
              <div className="py-6 flex flex-col items-center gap-4 text-center">
                <div className="w-14 h-14 grid place-items-center rounded-full bg-[#0a0a0a] text-[#cf8047] glow-gold">
                  <AacStarIcon className="w-6 h-6" />
                </div>
                <h2 className="text-2xl font-semibold">{t.successTitle}</h2>
                <p className="max-w-[38ch] text-sm leading-relaxed text-[#6e6c67]">
                  {t.successCopy}
                </p>
                <pre className="w-full text-left bg-[#f1f0ee] border border-[#e6e5e2] rounded-[0.875rem] p-3.5 text-xs leading-relaxed whitespace-pre-wrap font-sans">
                  {submittedSummary}
                </pre>
                <div className="flex flex-wrap gap-3 justify-center">
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="inline-flex items-center gap-2 min-h-[2.875rem] rounded-full accent-glow-btn px-6 py-3 text-sm font-medium whitespace-nowrap"
                  >
                    {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                    <span>{copied ? t.copiedSummary : t.copySummary}</span>
                  </button>
                  <button
                    type="button"
                    onClick={onClose}
                    className="inline-flex items-center justify-center min-h-[2.875rem] rounded-full bg-[#0a0a0a] text-white px-6 py-3 text-sm font-medium whitespace-nowrap"
                  >
                    {t.closeBtn}
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

interface ServiceDetailModalProps {
  serviceId: ServiceId | null;
  onClose: () => void;
  t: LangPack;
  onRequestQuote: (serviceTitle: string) => void;
}

export const ServiceDetailModal: React.FC<ServiceDetailModalProps> = ({
  serviceId,
  onClose,
  t,
  onRequestQuote,
}) => {
  useEffect(() => {
    if (!serviceId) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [serviceId, onClose]);

  const detail = serviceId ? t.serviceDetails[serviceId] : null;

  return (
    <AnimatePresence>
      {detail && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[130] flex items-end sm:items-center justify-center p-2.5 sm:p-5 bg-[#0a0a0a]/55 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-labelledby="svc-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <motion.div
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            transition={{ duration: 0.25 }}
            className="relative w-full max-w-[38rem] max-h-[92dvh] overflow-y-auto rounded-3xl sm:rounded-[2rem] bg-white p-5 sm:p-8 shadow-2xl border border-[#e6e5e2] text-[#111111]"
          >
            <button
              type="button"
              onClick={onClose}
              className="sticky float-right top-0 z-10 w-10 h-10 grid place-items-center rounded-full bg-[#f1f0ee] text-[#111111]/75 hover:bg-[#e3e2df]"
              aria-label={t.closeBtn}
            >
              <X className="w-4 h-4" />
            </button>

            <div className="mb-5 pr-12">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#b15f2c] tabular-nums">
                {detail.idx}
              </span>
              <h2 id="svc-modal-title" className="text-2xl sm:text-[1.75rem] font-semibold tracking-tight mt-1">
                {detail.title}
              </h2>
              <p className="text-sm text-[#6e6c67] mt-1">{detail.subtitle}</p>
            </div>

            <div className="mt-4">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-[#b15f2c] mb-2">
                {t.svcIncludedLbl}
              </h4>
              <div className="flex flex-wrap gap-2">
                {detail.included.map((item) => (
                  <span
                    key={item}
                    className="rounded-lg border border-[#e6e5e2] bg-[#f1f0ee] px-3 py-1.5 text-xs text-[#111111]"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-5">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-[#b15f2c] mb-2">
                {t.svcDeliverablesLbl}
              </h4>
              <ul className="space-y-1.5 text-sm text-[#111111]/85 list-disc pl-4">
                {detail.deliverables.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>

            <div className="mt-5">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-[#b15f2c] mb-1.5">
                {t.svcNoteLbl}
              </h4>
              <p className="text-sm leading-relaxed text-[#111111]/80">{detail.note}</p>
            </div>

            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={() => {
                  const title = detail.title;
                  onClose();
                  onRequestQuote(title);
                }}
                className="inline-flex items-center gap-3 min-h-[2.875rem] rounded-full bg-[#0a0a0a] text-white pl-5 pr-1.5 py-1.5 text-sm font-medium hover:bg-[#1e1e1e] transition-colors whitespace-nowrap"
              >
                <span>{t.ctaQuote}</span>
                <span className="w-9 h-9 grid place-items-center rounded-full bg-white text-[#0a0a0a]">
                  <ArrowRightIcon className="w-4 h-4" />
                </span>
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

interface LegalModalProps {
  legalKey: 'privacy' | 'terms' | null;
  onClose: () => void;
  t: LangPack;
}

export const LegalModal: React.FC<LegalModalProps> = ({ legalKey, onClose, t }) => {
  useEffect(() => {
    if (!legalKey) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [legalKey, onClose]);

  const content = legalKey ? t.legal[legalKey] : null;

  return (
    <AnimatePresence>
      {content && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[130] flex items-end sm:items-center justify-center p-2.5 sm:p-5 bg-[#0a0a0a]/55 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-labelledby="legal-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <motion.div
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="relative w-full max-w-[38rem] max-h-[92dvh] overflow-y-auto rounded-3xl sm:rounded-[2rem] bg-white p-5 sm:p-8 shadow-2xl border border-[#e6e5e2] text-[#111111]"
          >
            <button
              type="button"
              onClick={onClose}
              className="sticky float-right top-0 z-10 w-10 h-10 grid place-items-center rounded-full bg-[#f1f0ee] text-[#111111]/75"
              aria-label={t.closeBtn}
            >
              <X className="w-4 h-4" />
            </button>
            <h2 id="legal-modal-title" className="text-2xl font-semibold pr-12 mb-4">
              {content.title}
            </h2>
            <p className="text-[0.9375rem] leading-relaxed text-[#111111]/80">{content.body}</p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

interface AdminAuthModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export const AdminAuthModal: React.FC<AdminAuthModalProps> = ({
  open,
  onClose,
  onSuccess,
}) => {
  const [pin, setPin] = useState('');
  const [pending2faToken, setPending2faToken] = useState<string | null>(null);
  const [totpCode, setTotpCode] = useState('');
  const [recoveryMode, setRecoveryMode] = useState<'none' | 'request' | 'confirm'>('none');
  const [recoveryEmail, setRecoveryEmail] = useState('');
  const [recoveryToken, setRecoveryToken] = useState('');
  const [recoveryNewPin, setRecoveryNewPin] = useState('');
  const [statusMsg, setStatusMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (open) {
      setPin('');
      setPending2faToken(null);
      setTotpCode('');
      setRecoveryMode('none');
      setRecoveryEmail('');
      setRecoveryToken('');
      setRecoveryNewPin('');
      setStatusMsg('');
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const handlePinSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setStatusMsg('');
    try {
      const res = await cmsApi.loginWithPin(pin);
      if (res.requires2fa && res.pendingToken) {
        setPending2faToken(res.pendingToken);
        setPin('');
      } else if (res.authenticated) {
        if (res.token) setMemoryBearerToken(res.token);
        setPin('');
        onSuccess();
      }
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : 'Access denied.');
    } finally {
      setSubmitting(false);
    }
  };

  const handle2faSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pending2faToken) return;
    setSubmitting(true);
    setStatusMsg('');
    try {
      const res = await cmsApi.verify2fa(pending2faToken, totpCode);
      if (res.authenticated) {
        if (res.token) setMemoryBearerToken(res.token);
        onSuccess();
      }
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : 'Verification failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRecoveryRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await cmsApi.requestRecovery(recoveryEmail);
      setStatusMsg(res.message);
      setRecoveryMode('confirm');
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : 'Recovery request failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRecoveryConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await cmsApi.confirmRecovery(recoveryToken, recoveryNewPin);
      setRecoveryMode('none');
      setStatusMsg('PIN updated. Sign in with your new PIN.');
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : 'Recovery failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[130] flex items-end sm:items-center justify-center p-2.5 sm:p-5 bg-[#0a0a0a]/65 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-labelledby="auth-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <motion.div
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="relative w-full max-w-[30rem] max-h-[92dvh] overflow-y-auto rounded-3xl sm:rounded-[2rem] bg-[#0a0a0a] text-white p-6 sm:p-8 shadow-2xl border border-[#cf8047]/40 glow-gold"
          >
            <button
              type="button"
              onClick={onClose}
              className="sticky float-right top-0 z-10 w-10 h-10 grid place-items-center rounded-full bg-white/10 text-white/85 hover:bg-white/20"
              aria-label="Close"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="mb-5 pr-12 flex items-center gap-3">
              <div className="w-10 h-10 grid place-items-center rounded-xl bg-[#cf8047]/15 border border-[#cf8047]/40 text-[#cf8047]">
                <KeyRound className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[0.68rem] font-semibold uppercase tracking-wider text-[#cf8047]">
                  AAC Royal CMS
                </span>
                <h2 id="auth-modal-title" className="text-xl font-semibold">
                  {pending2faToken
                    ? 'Authenticator Verification'
                    : recoveryMode !== 'none'
                      ? 'Owner PIN Recovery'
                      : 'Enter Admin PIN'}
                </h2>
              </div>
            </div>

            {pending2faToken ? (
              <form onSubmit={handle2faSubmit} className="flex flex-col gap-4" autoComplete="off">
                <label className="flex flex-col gap-1.5">
                  <span className="text-xs font-semibold uppercase tracking-wide text-white/65">
                    6-Digit Authenticator Code
                  </span>
                  <input
                    type="text"
                    inputMode="numeric"
                    required
                    value={totpCode}
                    onChange={(e) => setTotpCode(e.target.value)}
                    autoFocus
                    className="w-full min-h-[2.875rem] border border-white/15 bg-white/5 rounded-[0.875rem] px-3.5 py-2.5 text-center tracking-[0.35em] text-lg text-white focus:border-[#cf8047] outline-none"
                  />
                </label>
                {statusMsg && (
                  <div className="p-3 rounded-xl bg-[#cf8047]/15 border border-[#cf8047]/40 text-xs text-[#f6c9a5]">
                    {statusMsg}
                  </div>
                )}
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center justify-center gap-2 min-h-[2.875rem] rounded-full accent-glow-btn px-5 text-sm font-medium"
                >
                  <span>{submitting ? 'Verifying...' : 'Verify & Open'}</span>
                </button>
              </form>
            ) : recoveryMode === 'request' ? (
              <form onSubmit={handleRecoveryRequest} className="flex flex-col gap-4" autoComplete="off">
                <label className="flex flex-col gap-1.5">
                  <span className="text-xs font-semibold uppercase tracking-wide text-white/65">
                    Registered Owner Email
                  </span>
                  <input
                    type="email"
                    required
                    value={recoveryEmail}
                    onChange={(e) => setRecoveryEmail(e.target.value)}
                    className="w-full min-h-[2.875rem] border border-white/15 bg-white/5 rounded-[0.875rem] px-3.5 py-2.5 text-sm text-white focus:border-[#cf8047] outline-none"
                  />
                </label>
                {statusMsg && (
                  <div className="p-3 rounded-xl bg-[#cf8047]/15 border border-[#cf8047]/40 text-xs text-[#f6c9a5]">
                    {statusMsg}
                  </div>
                )}
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setRecoveryMode('none');
                      setStatusMsg('');
                    }}
                    className="text-xs text-white/60 hover:text-white"
                  >
                    Back to PIN
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="min-h-[2.625rem] px-5 rounded-full accent-glow-btn text-xs font-semibold"
                  >
                    Request Recovery
                  </button>
                </div>
              </form>
            ) : recoveryMode === 'confirm' ? (
              <form onSubmit={handleRecoveryConfirm} className="flex flex-col gap-3.5" autoComplete="off">
                <input
                  type="text"
                  required
                  value={recoveryToken}
                  onChange={(e) => setRecoveryToken(e.target.value)}
                  placeholder="Server Recovery Token"
                  className="w-full min-h-[2.75rem] border border-white/15 bg-white/5 rounded-[0.875rem] px-3.5 text-sm text-white outline-none focus:border-[#cf8047]"
                />
                <input
                  type="password"
                  required
                  value={recoveryNewPin}
                  onChange={(e) => setRecoveryNewPin(e.target.value)}
                  placeholder="New PIN"
                  autoComplete="new-password"
                  className="w-full min-h-[2.75rem] border border-white/15 bg-white/5 rounded-[0.875rem] px-3.5 text-sm text-white outline-none focus:border-[#cf8047]"
                />
                {statusMsg && (
                  <div className="p-3 rounded-xl bg-[#cf8047]/15 border border-[#cf8047]/40 text-xs text-[#f6c9a5]">
                    {statusMsg}
                  </div>
                )}
                <button
                  type="submit"
                  disabled={submitting}
                  className="min-h-[2.75rem] rounded-full accent-glow-btn text-xs font-semibold"
                >
                  Confirm Reset
                </button>
              </form>
            ) : (
              <form onSubmit={handlePinSubmit} className="flex flex-col gap-4" autoComplete="off">
                <label className="flex flex-col gap-1.5">
                  <span className="text-xs font-semibold uppercase tracking-wide text-white/65">
                    PIN
                  </span>
                  <input
                    type="password"
                    required
                    value={pin}
                    onChange={(e) => setPin(e.target.value)}
                    autoComplete="new-password"
                    autoFocus
                    className="w-full min-h-[3rem] border border-white/15 bg-white/5 rounded-[0.875rem] px-4 py-2.5 text-base tracking-[0.2em] text-white focus:border-[#cf8047] outline-none"
                  />
                </label>

                {statusMsg && (
                  <div
                    className="p-3 rounded-[0.875rem] bg-[#cf8047]/15 border border-[#cf8047]/40 text-xs text-[#f6c9a5]"
                    role="status"
                  >
                    {statusMsg}
                  </div>
                )}

                <div className="mt-1 flex items-center justify-between gap-3">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center gap-3 min-h-[2.875rem] rounded-full accent-glow-btn pl-5 pr-1.5 py-1.5 text-sm font-medium whitespace-nowrap"
                  >
                    <span>{submitting ? 'Verifying...' : 'Unlock'}</span>
                    <span className="w-9 h-9 grid place-items-center rounded-full bg-white text-[#0a0a0a]">
                      <ArrowRightIcon className="w-4 h-4" />
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setRecoveryMode('request');
                      setStatusMsg('');
                    }}
                    className="text-xs text-white/50 hover:text-[#cf8047] transition-colors"
                  >
                    Recover
                  </button>
                </div>
              </form>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
