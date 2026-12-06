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
        className="inline-flex h-11 sm:h-9 items-center gap-1.5 rounded-xl border border-white/15 bg-transparent px-3 text-[14px] font-medium text-[#F8FAFC] whitespace-nowrap shrink-0 transition-colors duration-200 hover:border-[#39FF14]/60 hover:text-[#39FF14] cursor-pointer"
      >
        <Globe size={15} strokeWidth={1.75} className="text-[#39FF14]" aria-hidden="true" />
        <span>{current.short}</span>
        <ChevronDown
          size={14}
          strokeWidth={1.75}
          aria-hidden="true"
          className={`text-[#94A3B8] transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {open && (
        <div
          role="menu"
          aria-label={t.nav.language}
          className="absolute top-full mt-2 ltr:right-0 rtl:left-0 z-50 min-w-[164px] rounded-[14px] border border-white/15 bg-[#141B19]/95 p-1.5 backdrop-blur-xl shadow-[0_14px_34px_rgba(0,0,0,0.55)]"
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
                    ? 'bg-white/[0.06] text-[#F8FAFC]'
                    : 'text-[#94A3B8] hover:bg-white/[0.04] hover:text-[#F8FAFC]'
                }`}
              >
                <span className={item.code === 'ar' ? 'font-[Cairo,sans-serif]' : ''}>
                  {item.label}
                </span>
                {active && (
                  <Check
                    size={15}
                    strokeWidth={2.25}
                    className="shrink-0 text-[#39FF14]"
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
