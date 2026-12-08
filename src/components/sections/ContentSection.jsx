import Reveal from '../ui/Reveal.jsx';

export function ContentSection({
  id,
  kicker,
  title,
  description,
  children,
  className = '',
}) {
  return (
    <section
      id={id}
      aria-labelledby={id ? `${id}-heading` : undefined}
      className={`mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8 scroll-mt-20 ${className}`}
    >
      <div className="max-w-2xl">
        {kicker && (
          <Reveal>
            <p className="text-sm font-semibold text-blue-700 dark:text-[#38BDF8]">{kicker}</p>
          </Reveal>
        )}
        {title && (
          <Reveal delay={80}>
            <h2
              id={id ? `${id}-heading` : undefined}
              className="mt-1.5 text-[28px] leading-[1.18] font-bold sm:text-[36px] text-slate-900 dark:text-[#F8FAFC]"
            >
              {title}
            </h2>
          </Reveal>
        )}
        {description && (
          <Reveal delay={140}>
            <p className="mt-3 text-base leading-relaxed text-slate-600 dark:text-[#94A3B8]">
              {description}
            </p>
          </Reveal>
        )}
      </div>
      <div className="mt-10">{children}</div>
    </section>
  );
}

export default ContentSection;
