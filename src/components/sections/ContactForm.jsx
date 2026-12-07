import { AlertCircle, CheckCircle2, Clock, Mail, Send } from 'lucide-react';
import { useState } from 'react';
import { useApp } from '../../context/AppContext.jsx';
import { CONTACT_EMAIL, SOCIAL_LINKS } from '../../data/translations.js';
import { submitContactMessage } from '../../lib/supabasePublic.js';
import Button from '../ui/Button.jsx';

export function ContactForm() {
  const { lang, t, showToast } = useApp();
  const c = t.sections.contact;
  const [form, setForm] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [sending, setSending] = useState(false);

  const validate = () => {
    const next = {};
    if (!form.name.trim()) next.name = c.errName;
    if (!form.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      next.email = c.errEmail;
    }
    if (!form.subject.trim()) next.subject = c.errSubject;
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
        title: c.errSubject,
        description: c.errMessage,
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
      <div className="glass-card glass-card-neon flex flex-col items-start gap-4">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#39FF14]/15 text-[#39FF14]">
          <CheckCircle2 size={24} strokeWidth={1.75} />
        </div>
        <div>
          <h3 className="text-xl font-semibold text-[#F8FAFC]">{c.formSuccessTitle}</h3>
          <p className="mt-2 text-sm leading-relaxed text-[#94A3B8]">{c.formSuccessDesc}</p>
        </div>
        <Button
          variant="secondary"
          onClick={() => {
            setSubmitted(false);
            setForm({ name: '', email: '', subject: '', message: '' });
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
      className="glass-card glass-card-neon space-y-5"
    >
      {submitError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-200"
        >
          <AlertCircle size={17} className="mt-0.5 shrink-0 text-red-400" />
          <span>{submitError}</span>
        </div>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="contact-name" className="block text-sm font-medium text-[#F8FAFC]">
            {c.formName}
          </label>
          <input
            id="contact-name"
            type="text"
            placeholder={c.placeholderName}
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="mt-2 h-11 w-full rounded-[12px] border border-white/10 bg-[#0B0F0E] px-4 text-sm text-[#F8FAFC] placeholder:text-[#94A3B8]/55 transition-colors hover:border-[#39FF14]/60 focus:border-[#39FF14] focus:outline-none"
          />
          {errors.name && (
            <p className="mt-1.5 flex items-center gap-1.5 text-xs text-red-400">
              <AlertCircle size={13} /> {errors.name}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="contact-email" className="block text-sm font-medium text-[#F8FAFC]">
            {c.formEmail}
          </label>
          <input
            id="contact-email"
            type="email"
            dir="ltr"
            placeholder={c.placeholderEmail}
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="mt-2 h-11 w-full rounded-[12px] border border-white/10 bg-[#0B0F0E] px-4 text-sm text-[#F8FAFC] placeholder:text-[#94A3B8]/55 transition-colors hover:border-[#39FF14]/60 focus:border-[#39FF14] focus:outline-none rtl:text-right"
          />
          {errors.email && (
            <p className="mt-1.5 flex items-center gap-1.5 text-xs text-red-400">
              <AlertCircle size={13} /> {errors.email}
            </p>
          )}
        </div>
      </div>

      <div>
        <label htmlFor="contact-subject" className="block text-sm font-medium text-[#F8FAFC]">
          {c.formSubject}
        </label>
        <input
          id="contact-subject"
          type="text"
          placeholder={c.placeholderSubject}
          value={form.subject}
          onChange={(e) => setForm({ ...form, subject: e.target.value })}
          className="mt-2 h-11 w-full rounded-[12px] border border-white/10 bg-[#0B0F0E] px-4 text-sm text-[#F8FAFC] placeholder:text-[#94A3B8]/55 transition-colors hover:border-[#39FF14]/60 focus:border-[#39FF14] focus:outline-none"
        />
        {errors.subject && (
          <p className="mt-1.5 flex items-center gap-1.5 text-xs text-red-400">
            <AlertCircle size={13} /> {errors.subject}
          </p>
        )}
      </div>

      <div>
        <label htmlFor="contact-message" className="block text-sm font-medium text-[#F8FAFC]">
          {c.formMessage}
        </label>
        <textarea
          id="contact-message"
          rows={4}
          placeholder={c.placeholderMessage}
          value={form.message}
          onChange={(e) => setForm({ ...form, message: e.target.value })}
          className="mt-2 w-full rounded-[12px] border border-white/10 bg-[#0B0F0E] p-4 text-sm text-[#F8FAFC] placeholder:text-[#94A3B8]/55 transition-colors hover:border-[#39FF14]/60 focus:border-[#39FF14] focus:outline-none"
        />
        {errors.message && (
          <p className="mt-1.5 flex items-center gap-1.5 text-xs text-red-400">
            <AlertCircle size={13} /> {errors.message}
          </p>
        )}
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-4">
          <Button type="submit" variant="primary" disabled={sending} className="w-full sm:w-auto">
            <Send size={16} strokeWidth={1.75} />
            <span>{c.formSubmit}</span>
          </Button>
          <p className="inline-flex items-center gap-1.5 text-xs text-[#94A3B8]">
            <Clock size={13} className="shrink-0 text-[#39FF14]" />
            <span>{c.responseTimeNote}</span>
          </p>
        </div>

        <a
          href={SOCIAL_LINKS.email}
          dir="ltr"
          className="inline-flex items-center gap-2 text-sm text-[#94A3B8] hover:text-[#39FF14] transition-colors"
        >
          <Mail size={15} strokeWidth={1.75} className="text-[#39FF14]" />
          <span>{CONTACT_EMAIL}</span>
        </a>
      </div>
    </form>
  );
}

export default ContactForm;
