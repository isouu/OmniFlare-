import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { getTranslations } from '../data/translations.js';

const AppContext = createContext(null);
const LANG_KEY = 'omniflare-lang';
const THEME_KEY = 'omniflare-theme';
const SECTION_IDS = ['hero', 'services', 'projects', 'pricing', 'faq', 'contact'];

function normalizePath(pathname) {
  if (!pathname) return '/';
  const cleaned = pathname.replace(/\/+$/, '');
  return cleaned || '/';
}

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export function AppProvider({ children }) {
  const [path, setPath] = useState(() => normalizePath(window.location.pathname));
  const [activeSection, setActiveSection] = useState('hero');
  const [lang, setLangState] = useState(() => {
    try {
      const saved = window.localStorage.getItem(LANG_KEY);
      return saved === 'fr' || saved === 'ar' || saved === 'en' ? saved : 'en';
    } catch {
      return 'en';
    }
  });
  const [theme, setThemeState] = useState(() => {
    try {
      const saved = window.localStorage.getItem(THEME_KEY);
      return saved === 'light' || saved === 'dark' ? saved : 'dark';
    } catch {
      return 'dark';
    }
  });
  const [toasts, setToasts] = useState([]);
  const [quizPrefill, setQuizPrefill] = useState(null);

  const scrollRafRef = useRef(0);
  const wheelStateRef = useRef({
    rafId: 0,
    targetY: 0,
    currentY: 0,
    active: false,
  });

  const cancelAllSmoothScrolls = useCallback(() => {
    if (scrollRafRef.current) {
      window.cancelAnimationFrame(scrollRafRef.current);
      scrollRafRef.current = 0;
    }
    const w = wheelStateRef.current;
    if (w.rafId) {
      window.cancelAnimationFrame(w.rafId);
      w.rafId = 0;
    }
    w.active = false;
  }, []);

  const smoothScrollToY = useCallback(
    (rawTargetY, duration = 680) => {
      cancelAllSmoothScrolls();
      const maxScroll = Math.max(
        0,
        document.documentElement.scrollHeight - window.innerHeight,
      );
      const targetY = Math.max(0, Math.min(maxScroll, rawTargetY));

      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        window.scrollTo({ top: targetY, behavior: 'auto' });
        return;
      }

      const startY = window.scrollY;
      const distance = targetY - startY;
      if (Math.abs(distance) < 2) {
        window.scrollTo({ top: targetY, behavior: 'instant' });
        return;
      }

      const startTime = performance.now();
      const step = (now) => {
        const elapsed = now - startTime;
        const progress = Math.min(1, elapsed / duration);
        const eased = easeInOutCubic(progress);
        window.scrollTo({ top: startY + distance * eased, behavior: 'instant' });
        if (progress < 1) {
          scrollRafRef.current = window.requestAnimationFrame(step);
        } else {
          scrollRafRef.current = 0;
        }
      };

      scrollRafRef.current = window.requestAnimationFrame(step);
    },
    [cancelAllSmoothScrolls],
  );

  useEffect(() => {
    const root = document.documentElement;
    root.lang = lang;
    root.dir = lang === 'ar' ? 'rtl' : 'ltr';
    try {
      window.localStorage.setItem(LANG_KEY, lang);
    } catch {}
  }, [lang]);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', theme === 'dark');
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', theme === 'dark' ? '#090C12' : '#F8FAFC');
    }
    try {
      window.localStorage.setItem(THEME_KEY, theme);
    } catch {}
  }, [theme]);

  useEffect(() => {
    const handlePopState = () => {
      cancelAllSmoothScrolls();
      setPath(normalizePath(window.location.pathname));
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [cancelAllSmoothScrolls]);

  // Smooth mouse-wheel scrolling across the site (desktop fine pointer, respects reduced motion)
  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isTouch = window.matchMedia('(pointer: coarse)').matches;
    if (reducedMotion || isTouch) return;

    const w = wheelStateRef.current;

    const tickWheel = () => {
      const diff = w.targetY - w.currentY;
      if (Math.abs(diff) < 0.6) {
        window.scrollTo({ top: w.targetY, behavior: 'instant' });
        w.currentY = w.targetY;
        w.rafId = 0;
        w.active = false;
        return;
      }
      w.currentY += diff * 0.12;
      window.scrollTo({ top: w.currentY, behavior: 'instant' });
      w.rafId = window.requestAnimationFrame(tickWheel);
    };

    const handleWheel = (e) => {
      if (e.ctrlKey || e.defaultPrevented) return;
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      if (e.target instanceof Element && e.target.closest('textarea, select, [role="menu"]')) {
        return;
      }

      e.preventDefault();
      if (scrollRafRef.current) {
        window.cancelAnimationFrame(scrollRafRef.current);
        scrollRafRef.current = 0;
      }

      const maxScroll = Math.max(
        0,
        document.documentElement.scrollHeight - window.innerHeight,
      );
      const deltaMultiplier = e.deltaMode === 1 ? 36 : e.deltaMode === 2 ? window.innerHeight : 1;
      const delta = e.deltaY * deltaMultiplier;

      if (!w.active) {
        w.currentY = window.scrollY;
        w.targetY = window.scrollY;
        w.active = true;
      }

      w.targetY = Math.max(0, Math.min(maxScroll, w.targetY + delta));

      if (!w.rafId) {
        w.rafId = window.requestAnimationFrame(tickWheel);
      }
    };

    const handleInterrupt = () => {
      if (w.active) {
        cancelAllSmoothScrolls();
      }
    };

    window.addEventListener('wheel', handleWheel, { passive: false });
    window.addEventListener('mousedown', handleInterrupt, { passive: true });
    window.addEventListener('keydown', handleInterrupt, { passive: true });
    window.addEventListener('touchstart', handleInterrupt, { passive: true });

    return () => {
      cancelAllSmoothScrolls();
      window.removeEventListener('wheel', handleWheel);
      window.removeEventListener('mousedown', handleInterrupt);
      window.removeEventListener('keydown', handleInterrupt);
      window.removeEventListener('touchstart', handleInterrupt);
    };
  }, [cancelAllSmoothScrolls]);

  // Scroll spy on Home page sections
  useEffect(() => {
    if (path !== '/') return;

    const updateSpy = () => {
      const scrollPos = window.scrollY + 140;
      let current = 'hero';
      for (const id of SECTION_IDS) {
        const el = document.getElementById(id);
        if (el) {
          const top = el.getBoundingClientRect().top + window.scrollY;
          if (top <= scrollPos) {
            current = id;
          }
        }
      }
      setActiveSection(current);
    };

    updateSpy();
    window.addEventListener('scroll', updateSpy, { passive: true });
    return () => window.removeEventListener('scroll', updateSpy);
  }, [path]);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    ({ title, description = '', variant = 'success' }) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-3), { id, title, description, variant }]);
      window.setTimeout(() => {
        dismissToast(id);
      }, 4200);
    },
    [dismissToast],
  );

  const navigate = useCallback(
    (to) => {
      const [rawPathname, hashPart] = to.split('#');
      const targetPath = normalizePath(rawPathname || '/');
      const currentNormalized = normalizePath(window.location.pathname);

      if (targetPath !== currentNormalized) {
        window.history.pushState({}, '', to);
        setPath(targetPath);
      }

      if (hashPart) {
        let attempts = 0;
        const tryScrollToHash = () => {
          const el = document.getElementById(hashPart);
          if (el) {
            const top = el.getBoundingClientRect().top + window.scrollY - 84;
            smoothScrollToY(top, 700);
            return;
          }
          if (attempts < 8) {
            attempts += 1;
            window.requestAnimationFrame(tryScrollToHash);
          }
        };
        window.requestAnimationFrame(tryScrollToHash);
      } else {
        smoothScrollToY(0, 620);
      }
    },
    [smoothScrollToY],
  );

  const setLang = useCallback((nextLang) => {
    if (nextLang === 'en' || nextLang === 'fr' || nextLang === 'ar') {
      setLangState(nextLang);
    }
  }, []);

  const toggleTheme = useCallback(() => {
    setThemeState((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const dir = lang === 'ar' ? 'rtl' : 'ltr';
  const t = useMemo(() => getTranslations(lang), [lang]);

  const value = useMemo(
    () => ({
      path,
      activeSection,
      navigate,
      lang,
      dir,
      setLang,
      theme,
      toggleTheme,
      t,
      toasts,
      showToast,
      dismissToast,
      quizPrefill,
      setQuizPrefill,
    }),
    [
      path,
      activeSection,
      navigate,
      lang,
      dir,
      setLang,
      theme,
      toggleTheme,
      t,
      toasts,
      showToast,
      dismissToast,
      quizPrefill,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used inside AppProvider');
  }
  return ctx;
}
