import { AlertCircle, Check, Clock, Code2, MessageCircle, Palette, Rocket, Search } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import ContentSection from '../components/sections/ContentSection.jsx';
import Button from '../components/ui/Button.jsx';
import Reveal from '../components/ui/Reveal.jsx';
import { useApp } from '../context/AppContext.jsx';
import { buildWhatsAppUrl } from '../data/translations.js';
import { trackOrderByCode } from '../lib/supabasePublic.js';

const STAGE_ORDER = ['design', 'development', 'delivery'];
const STAGE_ICONS = {
  design: Palette,
  development: Code2,
  delivery: Rocket,
};

function readInitialCode() {
  try {
    const q = new URLSearchParams(window.location.search).get('code');
    return q ? q.trim().toUpperCase() : '';
  } catch {
    return '';
  }
}

export function TrackOrderPage() {
  const { t, lang } = useApp();
  const tr = t.trackOrder;
  const offerTiers = t.sections.projects.offerTiers;

  const [codeInput, setCodeInput] = useState(readInitialCode);
  const [loading, setLoading] = useState(() => readInitialCode().length >= 3);
  const [order, setOrder] = useState(null);
  const [errorState, setErrorState] = useState(null);

  const performLookup = useCallback(
    async (rawCode) => {
      const normalized = String(rawCode || '').trim().toUpperCase();
      if (!normalized || normalized.length < 3) {
        setOrder(null);
        setErrorState({ type: 'not_found', message: tr.notFoundDesc });
        return;
      }

      setLoading(true);
      setErrorState(null);
      setOrder(null);
      try {
        const result = await trackOrderByCode(normalized);
        setOrder(result);
        const url = new URL(window.location.href);
        url.searchParams.set('code', result.order_code);
        window.history.replaceState({}, '', `${url.pathname}${url.search}`);
      } catch (err) {
        if (err.status === 404 || err.code === 'ORDER_NOT_FOUND') {
          setErrorState({ type: 'not_found', message: tr.notFoundDesc });
        } else if (err.status === 503 || err.code === 'TRACKING_NOT_INITIALIZED') {
          setErrorState({ type: 'not_ready', message: tr.notReadyMsg });
        } else {
          setErrorState({ type: 'generic', message: tr.errorGeneric });
        }
      } finally {
        setLoading(false);
      }
    },
    [tr.errorGeneric, tr.notFoundDesc, tr.notReadyMsg],
  );

  useEffect(() => {
    const initial = readInitialCode();
    if (!initial || initial.length < 3) return;
    let cancelled = false;

    trackOrderByCode(initial)
      .then((result) => {
        if (!cancelled) setOrder(result);
      })
      .catch((err) => {
        if (cancelled) return;
        if (err.status === 404 || err.code === 'ORDER_NOT_FOUND') {
          setErrorState({ type: 'not_found', message: tr.notFoundDesc });
        } else if (err.status === 503 || err.code === 'TRACKING_NOT_INITIALIZED') {
          setErrorState({ type: 'not_ready', message: tr.notReadyMsg });
        } else {
          setErrorState({ type: 'generic', message: tr.errorGeneric });
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [tr.errorGeneric, tr.notFoundDesc, tr.notReadyMsg]);

  const handleSubmit = (e) => {
    e.preventDefault();
    performLookup(codeInput);
  };

  const currentStageIndex = order
    ? Math.max(0, STAGE_ORDER.indexOf(order.stage || 'design'))
    : -1;

  const formattedUpdated = order?.updated_at
    ? new Date(order.updated_at).toLocaleDateString(
        lang === 'ar' ? 'ar-DZ' : lang === 'fr' ? 'fr-FR' : 'en-US',
        { year: 'numeric', month: 'short', day: 'numeric' },
      )
    : '';

  const tierLabel = order?.offer_tier
    ? offerTiers[order.offer_tier] || order.offer_tier
    : '';

  const whatsappHelpUrl = buildWhatsAppUrl(
    `${t.whatsappFloating.prefilledMessage}${codeInput ? ` (${codeInput.toUpperCase()})` : ''}`,
  );

  return (
    <ContentSection
      id="track-order"
      kicker={tr.kicker}
      title={tr.title}
      description={tr.description}
      headingTag="h1"
      className="pt-12 sm:pt-16"
    >
      <div className="mx-auto max-w-3xl space-y-6">
        <Reveal>
          <form onSubmit={handleSubmit} className="glass-panel p-5 sm:p-7">
            <label
              htmlFor="order-code-input"
              className="block text-sm font-medium text-slate-900 dark:text-[#F8FAFC]"
            >
              {tr.codeLabel}
            </label>
            <div className="mt-2.5 flex flex-col gap-3 sm:flex-row">
              <div className="relative flex-1">
                <Search
                  size={17}
                  className="pointer-events-none absolute top-1/2 -translate-y-1/2 ltr:left-3.5 rtl:right-3.5 text-slate-400 dark:text-[#94A3B8]"
                  aria-hidden="true"
                />
                <input
                  id="order-code-input"
                  type="text"
                  dir="ltr"
                  value={codeInput}
                  onChange={(e) => setCodeInput(e.target.value.toUpperCase())}
                  placeholder={tr.codePlaceholder}
                  className="h-12 w-full rounded-[12px] border border-slate-300 bg-white ltr:pl-10 ltr:pr-4 rtl:pr-10 rtl:pl-4 text-sm font-semibold tracking-wider uppercase text-slate-900 placeholder:normal-case placeholder:font-normal placeholder:tracking-normal placeholder:text-slate-400 transition-colors focus:border-blue-600 focus:outline-none dark:border-white/10 dark:bg-[#090C12] dark:text-[#F8FAFC] dark:focus:border-[#38BDF8]"
                />
              </div>
              <Button
                type="submit"
                variant="primary"
                disabled={loading}
                className="sm:min-w-[165px] h-12"
              >
                {loading ? tr.searching : tr.submitBtn}
              </Button>
            </div>
            <p className="mt-3 text-xs text-slate-500 dark:text-[#94A3B8]">{tr.sampleHint}</p>
          </form>
        </Reveal>

        {errorState && (
          <div className="glass-card border-amber-500/35 bg-amber-50/70 dark:bg-amber-950/15 space-y-4">
            <div className="flex items-start gap-3">
              <AlertCircle
                size={20}
                className="mt-0.5 shrink-0 text-amber-600 dark:text-amber-400"
              />
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-[#F8FAFC]">
                  {errorState.type === 'not_found' ? tr.notFoundTitle : tr.title}
                </h2>
                <p className="mt-1 text-sm text-slate-600 dark:text-[#94A3B8]">
                  {errorState.message}
                </p>
              </div>
            </div>
            <div>
              <a
                href={whatsappHelpUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[40px] items-center gap-2 rounded-xl bg-[#25D366] px-4 text-xs font-semibold text-[#062412] transition-opacity hover:opacity-90"
              >
                <MessageCircle size={15} />
                <span>{t.sections.contact.whatsappCta}</span>
              </a>
            </div>
          </div>
        )}

        {order && (
          <Reveal>
            <div className="glass-panel p-6 sm:p-8 space-y-7">
              {/* Top Summary */}
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 dark:border-white/10 pb-5">
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider rtl:tracking-normal text-blue-700 dark:text-[#38BDF8] tabular-nums">
                    {tr.orderCodeLabel}: {order.order_code}
                  </span>
                  <h2 className="mt-1.5 text-2xl font-bold text-slate-900 dark:text-[#F8FAFC]">
                    {order.project_title}
                  </h2>
                  <p className="mt-1 text-sm text-slate-600 dark:text-[#94A3B8]">
                    {tr.clientLabel}: <strong className="text-slate-900 dark:text-[#F8FAFC]">{order.client_name}</strong>
                    {tierLabel ? ` · ${tierLabel}` : ''}
                  </p>
                </div>

                <div className="flex flex-col items-start sm:items-end gap-1 text-xs text-slate-600 dark:text-[#94A3B8]">
                  {order.estimated_delivery && (
                    <span className="inline-flex items-center gap-1.5 font-medium text-blue-700 dark:text-[#38BDF8] tabular-nums">
                      <Clock size={14} />
                      <span>
                        {tr.etaLabel}: {order.estimated_delivery}
                      </span>
                    </span>
                  )}
                  {formattedUpdated && (
                    <span className="tabular-nums">
                      {tr.updatedLabel}: {formattedUpdated}
                    </span>
                  )}
                </div>
              </div>

              {/* 3-Stage Stepper: Design -> Development -> Delivery */}
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider rtl:tracking-normal text-slate-500 dark:text-[#94A3B8] mb-4">
                  {tr.stageLabel}
                </p>
                <div className="grid gap-4 sm:grid-cols-3">
                  {tr.stages.map((st, idx) => {
                    const StageIcon = STAGE_ICONS[st.id] || Palette;
                    const isCompleted = idx < currentStageIndex || (currentStageIndex === 2 && idx === 2);
                    const isCurrent = idx === currentStageIndex && currentStageIndex < 2;

                    return (
                      <div
                        key={st.id}
                        className={`relative rounded-xl border p-4 transition-colors ${
                          isCompleted
                            ? 'border-blue-600/45 bg-blue-600/8 dark:border-[#38BDF8]/50 dark:bg-[#38BDF8]/10'
                            : isCurrent
                              ? 'border-blue-600 bg-blue-600/12 ring-1 ring-blue-600/25 dark:border-[#38BDF8] dark:bg-[#38BDF8]/15 dark:ring-[#38BDF8]/25'
                              : 'border-slate-200 bg-slate-50/70 opacity-65 dark:border-white/10 dark:bg-[#0D131F]/60'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div
                            className={`flex h-9 w-9 items-center justify-center rounded-lg border ${
                              isCompleted || isCurrent
                                ? 'border-blue-600 bg-blue-600 text-white dark:border-[#38BDF8] dark:bg-[#38BDF8] dark:text-[#090C12]'
                                : 'border-slate-300 bg-white text-slate-500 dark:border-white/15 dark:bg-[#111827] dark:text-[#94A3B8]'
                            }`}
                          >
                            {isCompleted ? (
                              <Check size={17} strokeWidth={2.4} />
                            ) : (
                              <StageIcon size={17} strokeWidth={1.9} />
                            )}
                          </div>
                          <span className="font-logo text-xs font-bold text-slate-400 dark:text-white/35 tabular-nums">
                            0{idx + 1}
                          </span>
                        </div>

                        <h3 className="mt-3 text-base font-bold text-slate-900 dark:text-[#F8FAFC]">
                          {st.title}
                        </h3>
                        <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-[#94A3B8]">
                          {st.desc}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>

              {order.client_note && (
                <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-4 dark:border-white/10 dark:bg-[#0D131F]/80">
                  <p className="text-xs font-semibold text-blue-700 dark:text-[#38BDF8]">
                    {tr.noteLabel}
                  </p>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-700 dark:text-[#E2E8F0] whitespace-pre-line">
                    {order.client_note}
                  </p>
                </div>
              )}
            </div>
          </Reveal>
        )}
      </div>
    </ContentSection>
  );
}

export default TrackOrderPage;
