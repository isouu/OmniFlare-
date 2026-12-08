import { AlertCircle, CheckCircle2, Clock, Mail, Send } from 'lucide-react';
import { useState } from 'react';
import { useApp } from '../../context/AppContext.jsx';
import { CONTACT_EMAIL, SOCIAL_LINKS } from '../../data/translations.js';
import { submitContactMessage } from '../../lib/supabasePublic.js';
import Button from '../ui/Button.jsx';
import Link from '../ui/Link.jsx';
import TrustBadges from '../ui/TrustBadges.jsx';

const INITIAL_FORM = {
  name: '',
  email: '',
  phone: '',
  projectType: '',
  budget: '',
  subject: '',
  message: '',
};

const INPUT_CLASS =
  'mt-2 h-11 w-full rounded-[12px] border border-slate-300 bg-white px-4 text-sm text-slate-900 placeholder:text-slate-400 transition-colors hover:border-blue-600/60 focus:border-blue-600 focus:outline-none dark:border-white/10 dark:bg-[#090C12] dark:text-[#F8FAFC] dark:placeholder:text-[#94A3B8]/55 dark:hover:border-[#38BDF8]/60 dark:focus:border-[#38BDF8]';

export function ContactForm() {
  const { lang, t, showToast, quizPrefill } = useApp();
  const c = t.sections.contact;
  const [form, setForm] = useState(INITIAL_FORM);
  const [appliedPrefill, setAppliedPrefill] = useState(null);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [sending, setSending] = useState(false);

  if (quizPrefill && quizPrefill !== appliedPrefill) {
    setAppliedPrefill(quizPrefill);
    setSubmitted(false);
    setForm((prev) => ({
      ...prev,
      projectType: quizPrefill.projectType || prev.projectType,
      budget: quizPrefill.budget || prev.budget,
      subject: quizPrefill.subject || prev.subject,
    }));
  }

  const validate = () => {
    const next = {};
    if (!form.name.trim()) next.name = c.errName;
    if (!form.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      next.email = c.errEmail;
    }
    const cleanPhone = form.phone.trim();
    const digits = cleanPhone.replace(/[^\d]/g, '');
    if (
      cleanPhone.length < 7 ||
      cleanPhone.length > 25 ||
      digits.length < 7 ||
      !/^[+\d\s().-]+$/.test(cleanPhone)
    ) {
      next.phone = c.errPhone;
    }
    if (!form.projectType.trim()) {
      next.projectType = c.errProjectType;
    }
    if (form.message.trim().length < 10) {
      next.message = c.errMessage;
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');

    if (!validate()) {
      showToast({
        title: c.errValidationTitle,
        description: c.errValidationDesc,
        variant: 'error',
      });
      return;
    }

    setSending(true);
    try {
      await submitContactMessage({ ...form, lang });
      setSubmitted(true);
      showToast({
        title: c.formSuccessTitle,
        description: c.formSuccessDesc,
        variant: 'success',
      });
    } catch (err) {
      const msg =
        err.code === 'RATE_LIMIT_EXCEEDED' || err.status === 429
          ? c.errRateLimit
          : err.message || 'Unable to send message right now.';
      setSubmitError(msg);
      showToast({
        title: c.name,
        description: msg,
        variant: 'error',
      });
    } finally {
      setSending(false);
    }
  };

  if (submitted) {
    return (
      <div className="glass-card glass-card-neon flex h-full flex-col items-start justify-center gap-4">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-600/15 text-blue-700 dark:bg-[#38BDF8]/15 dark:text-[#38BDF8]">
          <CheckCircle2 size={24} strokeWidth={1.75} />
        </div>
        <div>
          <h3 className="text-xl font-semibold text-slate-900 dark:text-[#F8FAFC]">
            {c.formSuccessTitle}
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-[#94A3B8]">
            {c.formSuccessDesc}
          </p>
        </div>
        <Button
          variant="secondary"
          onClick={() => {
            setSubmitted(false);
            setForm(INITIAL_FORM);
            setErrors({});
            setSubmitError('');
          }}
        >
          {c.formReset}
        </Button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="glass-card glass-card-neon h-full space-y-5"
    >
      {submitError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-700 dark:text-red-200"
        >
          <AlertCircle size={17} className="mt-0.5 shrink-0 text-red-600 dark:text-red-400" />
          <span>{submitError}</span>
        </div>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="contact-name" className="block text-sm font-medium text-slate-900 dark:text-[#F8FAFC]">
            {c.formName} <span className="text-blue-700 dark:text-[#38BDF8]">*</span>
          </label>
          <input
            id="contact-name"
            type="text"
            required
            placeholder={c.placeholderName}
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className={INPUT_CLASS}
          />
          {errors.name && (
            <p className="mt-1.5 flex items-center gap-1.5 text-xs text-red-600 dark:text-red-400">
              <AlertCircle size={13} /> {errors.name}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="contact-email" className="block text-sm font-medium text-slate-900 dark:text-[#F8FAFC]">
            {c.formEmail} <span className="text-blue-700 dark:text-[#38BDF8]">*</span>
          </label>
          <input
            id="contact-email"
            type="email"
            required
            dir="ltr"
            placeholder={c.placeholderEmail}
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className={`${INPUT_CLASS} rtl:text-right`}
          />
          {errors.email && (
            <p className="mt-1.5 flex items-center gap-1.5 text-xs text-red-600 dark:text-red-400">
              <AlertCircle size={13} /> {errors.email}
            </p>
          )}
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="contact-phone" className="block text-sm font-medium text-slate-900 dark:text-[#F8FAFC]">
            {c.formPhone} <span className="text-blue-700 dark:text-[#38BDF8]">*</span>
          </label>
          <input
            id="contact-phone"
            type="tel"
            required
            dir="ltr"
            placeholder={c.placeholderPhone}
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            className={`${INPUT_CLASS} rtl:text-right`}
          />
          {errors.phone && (
            <p className="mt-1.5 flex items-center gap-1.5 text-xs text-red-600 dark:text-red-400">
              <AlertCircle size={13} /> {errors.phone}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="contact-project-type" className="block text-sm font-medium text-slate-900 dark:text-[#F8FAFC]">
            {c.formProjectType} <span className="text-blue-700 dark:text-[#38BDF8]">*</span>
          </label>
          <select
            id="contact-project-type"
            required
            value={form.projectType}
            onChange={(e) => setForm({ ...form, projectType: e.target.value })}
            className={INPUT_CLASS}
          >
            <option value="">{c.placeholderProjectType}</option>
            {c.projectTypes.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          {errors.projectType && (
            <p className="mt-1.5 flex items-center gap-1.5 text-xs text-red-600 dark:text-red-400">
              <AlertCircle size={13} /> {errors.projectType}
            </p>
          )}
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="contact-budget" className="block text-sm font-medium text-slate-900 dark:text-[#F8FAFC]">
            {c.formBudget}
          </label>
          <select
            id="contact-budget"
            value={form.budget}
            onChange={(e) => setForm({ ...form, budget: e.target.value })}
            className={INPUT_CLASS}
          >
            {c.budgetOptions.map((opt) => (
              <option key={opt.value || 'open'} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="contact-subject" className="block text-sm font-medium text-slate-900 dark:text-[#F8FAFC]">
            {c.formSubject}
          </label>
          <input
            id="contact-subject"
            type="text"
            placeholder={c.placeholderSubject}
            value={form.subject}
            onChange={(e) => setForm({ ...form, subject: e.target.value })}
            className={INPUT_CLASS}
          />
        </div>
      </div>

      <div>
        <label htmlFor="contact-message" className="block text-sm font-medium text-slate-900 dark:text-[#F8FAFC]">
          {c.formMessage} <span className="text-blue-700 dark:text-[#38BDF8]">*</span>
        </label>
        <textarea
          id="contact-message"
          required
          rows={4}
          placeholder={c.placeholderMessage}
          value={form.message}
          onChange={(e) => setForm({ ...form, message: e.target.value })}
          className="mt-2 w-full rounded-[12px] border border-slate-300 bg-white p-4 text-sm text-slate-900 placeholder:text-slate-400 transition-colors hover:border-blue-600/60 focus:border-blue-600 focus:outline-none dark:border-white/10 dark:bg-[#090C12] dark:text-[#F8FAFC] dark:placeholder:text-[#94A3B8]/55 dark:hover:border-[#38BDF8]/60 dark:focus:border-[#38BDF8]"
        />
        {errors.message && (
          <p className="mt-1.5 flex items-center gap-1.5 text-xs text-red-600 dark:text-red-400">
            <AlertCircle size={13} /> {errors.message}
          </p>
        )}
      </div>

      <div className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-4">
            <Button type="submit" variant="primary" disabled={sending} className="w-full sm:w-auto">
              <Send size={16} strokeWidth={1.75} />
              <span>{c.formSubmit}</span>
            </Button>
            <p className="inline-flex items-center gap-1.5 text-xs text-slate-600 dark:text-[#94A3B8]">
              <Clock size={13} className="shrink-0 text-blue-700 dark:text-[#38BDF8]" />
              <span>{c.responseTimeNote}</span>
            </p>
          </div>

          <a
            href={SOCIAL_LINKS.email}
            dir="ltr"
            className="inline-flex items-center gap-2 text-sm text-slate-600 hover:text-blue-700 dark:text-[#94A3B8] dark:hover:text-[#38BDF8] transition-colors"
          >
            <Mail size={15} strokeWidth={1.75} className="text-blue-700 dark:text-[#38BDF8]" />
            <span>{CONTACT_EMAIL}</span>
          </a>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 dark:border-white/10 pt-4">
          <TrustBadges align="start" />
          <Link
            to="/terms"
            className="text-xs font-medium text-blue-700 hover:underline dark:text-[#38BDF8]"
          >
            {t.footer.terms}
          </Link>
        </div>
      </div>
    </form>
  );
}

export default ContactForm;
