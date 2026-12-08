import { Check, ChevronDown, Globe } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useApp } from '../../context/AppContext.jsx';

const LANGUAGES = [
  { code: 'en', short: 'EN', label: 'English', dir: 'ltr' },
  { code: 'fr', short: 'FR', label: 'Français', dir: 'ltr' },
  { code: 'ar', short: 'AR', label: 'العربية', dir: 'rtl' },
];

export function LanguageSwitcher() {
  const { lang, setLang, t } = useApp();
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);
  const buttonRef = useRef(null);
  const itemRefs = useRef([]);

  const current = LANGUAGES.find((item) => item.code === lang) || LANGUAGES[0];

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setOpen(false);
        buttonRef.current?.focus();
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const focusOption = (index) => {
    const safeIdx = (index + LANGUAGES.length) % LANGUAGES.length;
    itemRefs.current[safeIdx]?.focus();
  };

  const handleButtonKeyDown = (e) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      setOpen(true);
      const targetIdx = e.key === 'ArrowUp' ? LANGUAGES.length - 1 : 0;
      window.requestAnimationFrame(() => focusOption(targetIdx));
    }
  };

  const handleItemKeyDown = (e, index) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      focusOption(index + 1);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      focusOption(index - 1);
    } else if (e.key === 'Home') {
      e.preventDefault();
      focusOption(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      focusOption(LANGUAGES.length - 1);
    } else if (e.key === 'Tab') {
      setOpen(false);
    }
  };

  const handleSelect = (code) => {
    setLang(code);
    setOpen(false);
    buttonRef.current?.focus();
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        onKeyDown={handleButtonKeyDown}
        aria-label={t.nav.language}
        aria-expanded={open}
        aria-haspopup="menu"
        className="inline-flex h-9 items-center gap-1 rounded-xl border border-slate-300 dark:border-white/15 bg-transparent px-2 sm:px-3 text-[12px] sm:text-[14px] font-medium text-slate-900 dark:text-[#F8FAFC] whitespace-nowrap shrink-0 transition-colors duration-200 hover:border-blue-600/60 hover:text-blue-700 dark:hover:border-[#38BDF8]/60 dark:hover:text-[#38BDF8] cursor-pointer"
      >
        <Globe size={14} strokeWidth={1.75} className="text-blue-600 dark:text-[#38BDF8]" aria-hidden="true" />
        <span>{current.short}</span>
        <ChevronDown
          size={13}
          strokeWidth={1.75}
          aria-hidden="true"
          className={`text-slate-500 dark:text-[#94A3B8] transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {open && (
        <div
          role="menu"
          aria-label={t.nav.language}
          className="absolute top-full mt-2 ltr:right-0 rtl:left-0 z-50 min-w-[164px] rounded-[14px] border border-slate-200 dark:border-white/15 bg-white/95 dark:bg-[#111827]/95 p-1.5 backdrop-blur-xl shadow-[0_14px_34px_rgba(15,23,42,0.14)] dark:shadow-[0_14px_34px_rgba(0,0,0,0.55)]"
        >
          {LANGUAGES.map((item, idx) => {
            const active = item.code === lang;
            return (
              <button
                key={item.code}
                ref={(el) => {
                  itemRefs.current[idx] = el;
                }}
                type="button"
                role="menuitemradio"
                aria-checked={active}
                dir={item.dir}
                onClick={() => handleSelect(item.code)}
                onKeyDown={(e) => handleItemKeyDown(e, idx)}
                className={`flex w-full items-center justify-between gap-3 rounded-[10px] px-3 py-2.5 text-[14px] font-medium transition-colors duration-150 cursor-pointer ${
                  active
                    ? 'bg-slate-100 text-slate-900 dark:bg-white/[0.06] dark:text-[#F8FAFC]'
                    : 'text-slate-600 hover:bg-slate-100/70 hover:text-slate-900 dark:text-[#94A3B8] dark:hover:bg-white/[0.04] dark:hover:text-[#F8FAFC]'
                }`}
              >
                <span className={item.code === 'ar' ? "font-['IBM_Plex_Sans_Arabic','Cairo',sans-serif]" : ''}>
                  {item.label}
                </span>
                {active && (
                  <Check
                    size={15}
                    strokeWidth={2.25}
                    className="shrink-0 text-blue-600 dark:text-[#38BDF8]"
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default LanguageSwitcher;
