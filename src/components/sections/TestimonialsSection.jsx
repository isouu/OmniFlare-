import { AlertCircle, MessageSquarePlus, Quote, Star, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useApp } from '../../context/AppContext.jsx';
import { getCompanyData } from '../../data/company.js';
import { fetchPublishedReviews, submitClientReview } from '../../lib/supabasePublic.js';
import Button from '../ui/Button.jsx';
import Reveal from '../ui/Reveal.jsx';
import ContentSection from './ContentSection.jsx';

const LOCAL_REVIEWS_KEY = 'omniflare-submitted-reviews';

function readLocalReviews() {
  try {
    const raw = window.localStorage.getItem(LOCAL_REVIEWS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function TestimonialsSection() {
  const { lang, t, showToast } = useApp();
  const rev = t.sections.testimonials;
  const { testimonials } = getCompanyData(lang);

  const [remoteReviews, setRemoteReviews] = useState([]);
  const [localReviews, setLocalReviews] = useState(readLocalReviews);
  const [modalOpen, setModalOpen] = useState(false);

  const [author, setAuthor] = useState('');
  const [business, setBusiness] = useState('');
  const [rating, setRating] = useState(5);
  const [quote, setQuote] = useState('');
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    fetchPublishedReviews().then((rows) => {
      if (active && rows.length > 0) {
        setRemoteReviews(rows);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const mergedReviews = (() => {
    const seen = new Set();
    const list = [];
    for (const item of [...localReviews, ...remoteReviews, ...testimonials]) {
      const key = `${String(item.author || '').toLowerCase()}::${String(item.quote || '').slice(0, 32).toLowerCase()}`;
      if (!seen.has(key)) {
        seen.add(key);
        list.push(item);
      }
    }
    return list;
  })();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    if (author.trim().length < 2 || business.trim().length < 2 || quote.trim().length < 8) {
      setFormError(rev.errFields);
      return;
    }

    setSubmitting(true);
    try {
      const saved = await submitClientReview({
        author,
        business,
        rating,
        quote,
        lang,
      });

      const nextLocal = [saved, ...localReviews].slice(0, 6);
      setLocalReviews(nextLocal);
      try {
        window.localStorage.setItem(LOCAL_REVIEWS_KEY, JSON.stringify(nextLocal));
      } catch {}

      setAuthor('');
      setBusiness('');
      setRating(5);
      setQuote('');
      setModalOpen(false);
      showToast({
        title: rev.successTitle,
        description: rev.successDesc,
        variant: 'success',
      });
    } catch (err) {
      setFormError(err.message || rev.errFields);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ContentSection
      id="testimonials"
      kicker={rev.name}
      title={rev.title}
      description={rev.description}
    >
      <div className="mb-8 flex justify-start">
        <Button
          variant="secondary"
          type="button"
          onClick={() => {
            setFormError('');
            setModalOpen(true);
          }}
        >
          <MessageSquarePlus size={17} strokeWidth={1.85} aria-hidden="true" />
          <span>{rev.addReviewBtn}</span>
        </Button>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {mergedReviews.map((item, idx) => {
          const stars = Math.max(1, Math.min(5, Number(item.rating) || 5));
          return (
            <Reveal key={item.id || `${item.business}-${idx}`} delay={Math.min(idx * 60, 240)}>
              <article className="glass-card glass-card-interactive flex h-full flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-slate-100 text-blue-700 dark:border-white/10 dark:bg-[#111827] dark:text-[#38BDF8]">
                      <Quote size={18} strokeWidth={1.75} aria-hidden="true" />
                    </div>
                    <div className="flex items-center gap-0.5 text-amber-400" aria-label={`${stars}/5`}>
                      {[1, 2, 3, 4, 5].map((n) => (
                        <Star
                          key={n}
                          size={14}
                          strokeWidth={1.75}
                          className={n <= stars ? 'fill-amber-400 text-amber-400' : 'text-slate-300 dark:text-white/15'}
                          aria-hidden="true"
                        />
                      ))}
                    </div>
                  </div>
                  <p className="mt-4 text-sm leading-relaxed text-slate-700 dark:text-[#CBD5E1]">
                    “{item.quote}”
                  </p>
                </div>

                <div className="mt-5 border-t border-slate-200 dark:border-white/10 pt-4">
                  <p className="text-sm font-semibold text-slate-900 dark:text-[#F8FAFC]">
                    {item.author}
                  </p>
                  <p className="mt-0.5 text-xs font-medium text-blue-700 dark:text-[#38BDF8]">
                    {item.business}
                  </p>
                </div>
              </article>
            </Reveal>
          );
        })}
      </div>

      {/* Add Review Modal */}
      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-review-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-4 backdrop-blur-sm"
          onClick={(e) => {
            if (e.target === e.currentTarget && !submitting) setModalOpen(false);
          }}
        >
          <div className="glass-panel w-full max-w-lg p-6 sm:p-7">
            <div className="flex items-start justify-between gap-4 border-b border-slate-200 dark:border-white/10 pb-4">
              <div>
                <h3 id="add-review-title" className="text-xl font-bold text-slate-900 dark:text-[#F8FAFC]">
                  {rev.modalTitle}
                </h3>
                <p className="mt-1 text-xs sm:text-sm text-slate-600 dark:text-[#94A3B8]">
                  {rev.modalSubtitle}
                </p>
              </div>
              <button
                type="button"
                onClick={() => !submitting && setModalOpen(false)}
                aria-label={rev.cancelBtn}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 text-slate-600 hover:border-blue-600 hover:text-blue-700 dark:border-white/15 dark:text-[#94A3B8] dark:hover:border-[#38BDF8] dark:hover:text-[#38BDF8] cursor-pointer"
              >
                <X size={18} strokeWidth={1.85} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              {formError && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-xl border border-red-500/40 bg-red-500/10 px-3.5 py-2.5 text-xs sm:text-sm text-red-700 dark:text-red-200"
                >
                  <AlertCircle size={16} className="mt-0.5 shrink-0 text-red-600 dark:text-red-400" />
                  <span>{formError}</span>
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="review-author" className="block text-sm font-medium text-slate-900 dark:text-[#F8FAFC]">
                    {rev.nameLabel}
                  </label>
                  <input
                    id="review-author"
                    type="text"
                    required
                    value={author}
                    onChange={(e) => setAuthor(e.target.value)}
                    placeholder={rev.namePlaceholder}
                    className="mt-1.5 h-11 w-full rounded-[12px] border border-slate-300 bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none dark:border-white/15 dark:bg-[#090C12] dark:text-[#F8FAFC] dark:focus:border-[#38BDF8]"
                  />
                </div>
                <div>
                  <label htmlFor="review-business" className="block text-sm font-medium text-slate-900 dark:text-[#F8FAFC]">
                    {rev.businessLabel}
                  </label>
                  <input
                    id="review-business"
                    type="text"
                    required
                    value={business}
                    onChange={(e) => setBusiness(e.target.value)}
                    placeholder={rev.businessPlaceholder}
                    className="mt-1.5 h-11 w-full rounded-[12px] border border-slate-300 bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none dark:border-white/15 dark:bg-[#090C12] dark:text-[#F8FAFC] dark:focus:border-[#38BDF8]"
                  />
                </div>
              </div>

              <div>
                <span className="block text-sm font-medium text-slate-900 dark:text-[#F8FAFC]">
                  {rev.ratingLabel}
                </span>
                <div className="mt-2 flex items-center gap-1.5">
                  {[1, 2, 3, 4, 5].map((value) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() => setRating(value)}
                      aria-label={`${value} / 5`}
                      className="rounded-lg p-1.5 transition-transform hover:scale-110 cursor-pointer"
                    >
                      <Star
                        size={22}
                        strokeWidth={1.75}
                        className={
                          value <= rating
                            ? 'fill-amber-400 text-amber-400'
                            : 'text-slate-300 dark:text-white/20'
                        }
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label htmlFor="review-quote" className="block text-sm font-medium text-slate-900 dark:text-[#F8FAFC]">
                  {rev.quoteLabel}
                </label>
                <textarea
                  id="review-quote"
                  rows={3}
                  required
                  value={quote}
                  onChange={(e) => setQuote(e.target.value)}
                  placeholder={rev.quotePlaceholder}
                  className="mt-1.5 w-full rounded-[12px] border border-slate-300 bg-white p-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none dark:border-white/15 dark:bg-[#090C12] dark:text-[#F8FAFC] dark:focus:border-[#38BDF8]"
                />
              </div>

              <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
                <Button
                  type="button"
                  variant="secondary"
                  disabled={submitting}
                  onClick={() => setModalOpen(false)}
                >
                  {rev.cancelBtn}
                </Button>
                <Button type="submit" variant="primary" disabled={submitting}>
                  {submitting ? rev.submittingBtn : rev.submitBtn}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </ContentSection>
  );
}

export default TestimonialsSection;
