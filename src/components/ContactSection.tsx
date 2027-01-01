import React, { useEffect, useState } from 'react';
import {
  ArrowUpRight,
  CheckCircle2,
  Download,
  Globe,
  History,
  Mail,
  Send,
  Trash2,
} from 'lucide-react';
import { motion } from 'motion/react';
import { FOUNDER_WEBSITE } from '../data/ecosystem';
import { useLanguage } from '../i18n/LanguageContext';
import { downloadCsv } from '../utils/exportReport';
import { triggerHaptic } from '../utils/haptics';
import {
  CONTACTS_UPDATED_EVENT,
  deleteContactInquiry,
  getContactInquiries,
  saveContactInquiry,
  StoredContactInquiry,
} from '../utils/storage';
import { logAnalyticsEvent } from '../lib/firebase';

interface FormState {
  name: string;
  email: string;
  subject: string;
  message: string;
}

interface FormErrors {
  name?: string;
  email?: string;
  subject?: string;
  message?: string;
}

const CONTACT_EMAIL = 'mouadmoussief@gmail.com';

const SOCIAL_LINKS = [
  {
    platform: 'Portfolio',
    href: FOUNDER_WEBSITE,
  },
  {
    platform: 'Email Direct',
    href: `mailto:${CONTACT_EMAIL}`,
  },
  {
    platform: 'GitHub',
    href: 'https://github.com/search?q=mouadmouasseif',
  },
] as const;

export interface ContactPrefillPayload {
  id: number;
  subject: string;
  message: string;
}

interface ContactSectionProps {
  prefillInquiry?: ContactPrefillPayload | null;
}

export const ContactSection: React.FC<ContactSectionProps> = ({
  prefillInquiry = null,
}) => {
  const { language, t } = useLanguage();
  const isFr = language === 'fr';
  const [form, setForm] = useState<FormState>({
    name: '',
    email: '',
    subject: '',
    message: '',
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitted, setSubmitted] = useState(false);
  const [savedEntry, setSavedEntry] = useState<StoredContactInquiry | null>(null);
  const [history, setHistory] = useState<StoredContactInquiry[]>(() =>
    getContactInquiries()
  );
  const [showHistory, setShowHistory] = useState(false);

  useEffect(() => {
    const syncHistory = () => setHistory(getContactInquiries());
    window.addEventListener(CONTACTS_UPDATED_EVENT, syncHistory);
    return () => window.removeEventListener(CONTACTS_UPDATED_EVENT, syncHistory);
  }, []);

  useEffect(() => {
    if (!prefillInquiry) return;
    setForm((prev) => ({
      ...prev,
      subject: prefillInquiry.subject,
      message: prefillInquiry.message,
    }));
    setErrors({});
    setSavedEntry(null);
    setSubmitted(false);
  }, [prefillInquiry]);

  const validate = (): FormErrors => {
    const next: FormErrors = {};
    if (!form.name.trim()) next.name = t.contact.errName;
    if (!form.email.trim()) {
      next.email = t.contact.errEmailMissing;
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      next.email = t.contact.errEmailInvalid;
    }
    if (!form.subject.trim()) next.subject = t.contact.errSubject;
    if (form.message.trim().length < 10) {
      next.message = t.contact.errMessage;
    }
    return next;
  };

  const buildMailtoHref = (entry: {
    name: string;
    email: string;
    subject: string;
    message: string;
  }) => {
    const subject = encodeURIComponent(`[MOTION AI] ${entry.subject}`);
    const body = encodeURIComponent(
      `From: ${entry.name} (${entry.email})\n\n${entry.message}`
    );
    return `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validate();
    setErrors(validation);
    if (Object.keys(validation).length > 0) {
      triggerHaptic('tap');
      return;
    }
    const stored = saveContactInquiry({
      name: form.name,
      email: form.email,
      subject: form.subject,
      message: form.message,
    });
    setSavedEntry(stored);
    setHistory(getContactInquiries());
    logAnalyticsEvent('contact_inquiry_saved', {
      subject: stored.subject.slice(0, 80),
      language,
    });
    triggerHaptic('success');
    setSubmitted(true);
  };

  const handleReset = () => {
    triggerHaptic('soft');
    setForm({ name: '', email: '', subject: '', message: '' });
    setErrors({});
    setSavedEntry(null);
    setSubmitted(false);
  };

  const handleExportHistory = () => {
    triggerHaptic('success');
    downloadCsv(
      'motion-ai-inquiries.csv',
      ['Date', 'Name', 'Email', 'Subject', 'Message'],
      history.map((item) => [
        new Date(item.createdAt).toISOString(),
        item.name,
        item.email,
        item.subject,
        item.message,
      ])
    );
  };

  return (
    <section
      id="contact"
      className="relative py-20 sm:py-28 border-t border-white/10 bg-[#070710]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5"
          >
            <p className="text-xs font-medium tracking-[0.2em] uppercase text-[#24D9FF] mb-3">
              {t.contact.eyebrow}
            </p>
            <h2 className="font-display text-4xl sm:text-6xl font-extrabold uppercase tracking-tight text-white leading-[0.96]">
              {t.contact.title}
            </h2>
            <p className="mt-5 text-base text-slate-300 leading-relaxed">
              {t.contact.subtitle}
            </p>

            <div className="mt-8 pt-6 border-t border-white/10 space-y-4">
              <div className="flex items-start gap-3">
                <Mail
                  className="w-4 h-4 text-[#8D3CFF] mt-1 shrink-0"
                  aria-hidden="true"
                />
                <div>
                  <p className="text-sm font-medium text-white">
                    {t.contact.directTitle}
                  </p>
                  <a
                    href={`mailto:${CONTACT_EMAIL}`}
                    className="inline-flex items-center gap-1 text-xs text-[#24D9FF] hover:text-white transition-colors mt-0.5"
                  >
                    <span>{CONTACT_EMAIL}</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                  <p className="text-xs text-slate-400 mt-1">
                    {t.contact.directBody}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Globe
                  className="w-4 h-4 text-[#24D9FF] mt-1 shrink-0"
                  aria-hidden="true"
                />
                <div>
                  <p className="text-sm font-medium text-white">
                    {t.contact.founderSiteTitle}
                  </p>
                  <a
                    href={FOUNDER_WEBSITE}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs text-[#24D9FF] hover:text-white transition-colors mt-0.5"
                  >
                    <span>mouadmouasseif.vercel.app</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>

              <div className="pt-4 border-t border-white/8">
                <p className="text-xs font-medium uppercase tracking-wider text-slate-400 mb-3">
                  {t.contact.socialTitle}
                </p>
                <div className="flex flex-wrap gap-2.5">
                  {SOCIAL_LINKS.map((link) => (
                    <a
                      key={link.platform}
                      href={link.href}
                      target={link.href.startsWith('http') ? '_blank' : undefined}
                      rel={
                        link.href.startsWith('http')
                          ? 'noopener noreferrer'
                          : undefined
                      }
                      onClick={() => triggerHaptic('select')}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border border-white/12 bg-[#0D0E1B] text-slate-200 hover:border-[#24D9FF]/50 hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#24D9FF]"
                    >
                      <span>{link.platform}</span>
                      <ArrowUpRight className="w-3.5 h-3.5 text-[#24D9FF]" />
                    </a>
                  ))}
                </div>
              </div>

              {history.length > 0 && (
                <div className="pt-4 border-t border-white/8">
                  <button
                    type="button"
                    onClick={() => {
                      triggerHaptic('soft');
                      setShowHistory((prev) => !prev);
                    }}
                    className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#24D9FF] hover:text-white transition-colors cursor-pointer"
                  >
                    <History className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>
                      {isFr
                        ? `Demandes enregistrées (${history.length})`
                        : `Saved inquiries (${history.length})`}
                    </span>
                  </button>

                  {showHistory && (
                    <div className="mt-3 space-y-2.5 max-h-64 overflow-y-auto pr-1">
                      <div className="flex items-center justify-between text-[11px] text-slate-400">
                        <span>
                          {isFr ? 'Stocké localement sur cet appareil' : 'Saved locally on this device'}
                        </span>
                        <button
                          type="button"
                          onClick={handleExportHistory}
                          className="inline-flex items-center gap-1 text-[#24D9FF] hover:text-white cursor-pointer"
                        >
                          <Download className="w-3 h-3" />
                          <span>CSV</span>
                        </button>
                      </div>
                      {history.map((item) => (
                        <div
                          key={item.id}
                          className="p-3 rounded-lg border border-white/10 bg-[#0D0E1B] text-xs space-y-1"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <p className="font-semibold text-white truncate">
                              {item.subject}
                            </p>
                            <button
                              type="button"
                              aria-label="Delete inquiry"
                              onClick={() => {
                                triggerHaptic('tap');
                                setHistory(deleteContactInquiry(item.id));
                              }}
                              className="text-slate-500 hover:text-rose-400 cursor-pointer shrink-0"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          <p className="text-slate-400 truncate">
                            {item.name} · {item.email}
                          </p>
                          <p className="text-slate-300 line-clamp-2">
                            {item.message}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7"
          >
            <div className="rounded-2xl border border-white/10 bg-[#0D0E1B] p-6 sm:p-8 lg:p-10">
              {submitted && savedEntry ? (
                <div
                  role="status"
                  aria-live="polite"
                  className="py-10 text-center max-w-md mx-auto"
                >
                  <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-[#24D9FF]/12 border border-[#24D9FF]/30 text-[#24D9FF] mb-4">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <h3 className="font-display text-3xl font-bold uppercase text-white">
                    {t.contact.successTitle}
                  </h3>
                  <p className="mt-3 text-sm text-slate-300 leading-relaxed">
                    {t.contact.successBodyBefore}{' '}
                    <strong className="text-white">{savedEntry.name}</strong>.{' '}
                    {t.contact.successBodyMid}{' '}
                    <strong className="text-white">{savedEntry.subject}</strong>{' '}
                    {t.contact.successBodyAfter}
                  </p>
                  <p className="mt-2 font-mono text-[11px] text-[#24D9FF]">
                    {isFr
                      ? 'Enregistré localement · prêt à envoyer par e-mail'
                      : 'Saved locally · ready to dispatch via email'}
                  </p>
                  <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                    <a
                      href={buildMailtoHref(savedEntry)}
                      onClick={() => triggerHaptic('tap')}
                      className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-xs font-semibold tracking-wider uppercase text-white rounded-lg bg-[#8D3CFF] hover:bg-[#7A28F0] transition-colors"
                    >
                      <Mail className="w-3.5 h-3.5" />
                      <span>
                        {isFr ? 'Ouvrir dans Messagerie' : 'Open in Email App'}
                      </span>
                    </a>
                    <button
                      type="button"
                      onClick={handleReset}
                      className="inline-flex items-center justify-center px-5 py-2.5 text-xs font-semibold tracking-wider uppercase text-white rounded-lg border border-white/15 hover:border-white/30 bg-white/[0.04] hover:bg-white/[0.08] transition-colors cursor-pointer"
                    >
                      {t.contact.sendAnother}
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label
                        htmlFor="contact-name"
                        className="block text-xs font-medium uppercase tracking-wider text-slate-300 mb-2"
                      >
                        {t.contact.formNameLabel}
                      </label>
                      <input
                        id="contact-name"
                        name="name"
                        type="text"
                        autoComplete="name"
                        value={form.name}
                        onChange={(e) => {
                          setForm({ ...form, name: e.target.value });
                          if (errors.name) setErrors({ ...errors, name: undefined });
                        }}
                        placeholder={t.contact.formNamePlaceholder}
                        className="w-full px-4 py-3 text-sm text-white placeholder:text-slate-500 bg-[#070710] border border-white/12 rounded-lg focus:outline-none focus:border-[#24D9FF] transition-colors"
                      />
                      {errors.name && (
                        <p className="mt-1.5 text-xs text-rose-400">{errors.name}</p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="contact-email"
                        className="block text-xs font-medium uppercase tracking-wider text-slate-300 mb-2"
                      >
                        {t.contact.formEmailLabel}
                      </label>
                      <input
                        id="contact-email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        value={form.email}
                        onChange={(e) => {
                          setForm({ ...form, email: e.target.value });
                          if (errors.email) setErrors({ ...errors, email: undefined });
                        }}
                        placeholder={t.contact.formEmailPlaceholder}
                        className="w-full px-4 py-3 text-sm text-white placeholder:text-slate-500 bg-[#070710] border border-white/12 rounded-lg focus:outline-none focus:border-[#24D9FF] transition-colors"
                      />
                      {errors.email && (
                        <p className="mt-1.5 text-xs text-rose-400">{errors.email}</p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="contact-subject"
                      className="block text-xs font-medium uppercase tracking-wider text-slate-300 mb-2"
                    >
                      {t.contact.formSubjectLabel}
                    </label>
                    <input
                      id="contact-subject"
                      name="subject"
                      type="text"
                      value={form.subject}
                      onChange={(e) => {
                        setForm({ ...form, subject: e.target.value });
                        if (errors.subject) setErrors({ ...errors, subject: undefined });
                      }}
                      placeholder={t.contact.formSubjectPlaceholder}
                      className="w-full px-4 py-3 text-sm text-white placeholder:text-slate-500 bg-[#070710] border border-white/12 rounded-lg focus:outline-none focus:border-[#24D9FF] transition-colors"
                    />
                    {errors.subject && (
                      <p className="mt-1.5 text-xs text-rose-400">{errors.subject}</p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="contact-message"
                      className="block text-xs font-medium uppercase tracking-wider text-slate-300 mb-2"
                    >
                      {t.contact.formMessageLabel}
                    </label>
                    <textarea
                      id="contact-message"
                      name="message"
                      rows={5}
                      value={form.message}
                      onChange={(e) => {
                        setForm({ ...form, message: e.target.value });
                        if (errors.message) setErrors({ ...errors, message: undefined });
                      }}
                      placeholder={t.contact.formMessagePlaceholder}
                      className="w-full px-4 py-3 text-sm text-white placeholder:text-slate-500 bg-[#070710] border border-white/12 rounded-lg focus:outline-none focus:border-[#24D9FF] transition-colors resize-y"
                    />
                    {errors.message && (
                      <p className="mt-1.5 text-xs text-rose-400">{errors.message}</p>
                    )}
                  </div>

                  <div className="pt-2 flex flex-wrap items-center justify-between gap-4">
                    <span className="text-xs text-slate-400">
                      {t.contact.requiredNote}
                    </span>
                    <button
                      type="submit"
                      className="inline-flex items-center justify-center gap-2 px-6 py-3 text-xs font-semibold tracking-wider uppercase text-white rounded-lg bg-[#8D3CFF] hover:bg-[#7A28F0] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#24D9FF] shadow-[0_0_24px_-4px_rgba(141,60,255,0.6)]"
                    >
                      <span>{t.contact.submitButton}</span>
                      <Send className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </form>
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
