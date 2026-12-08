import { ArrowUp } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useApp } from '../../context/AppContext.jsx';

export function ScrollToTopButton() {
  const { navigate, lang } = useApp();
  const [visible, setVisible] = useState(false);

  const isAr = lang === 'ar';
  const ariaLabel = isAr ? 'العودة إلى أعلى الصفحة' : lang === 'fr' ? 'Retour en haut' : 'Scroll to top';

  useEffect(() => {
    const onScroll = () => {
      setVisible(window.scrollY > 320);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const scrollToTop = () => {
    navigate('/#hero');
  };

  if (!visible) return null;

  return (
    <button
      type="button"
      onClick={scrollToTop}
      aria-label={ariaLabel}
      title={ariaLabel}
      className="fixed bottom-6 left-5 sm:left-6 z-40 flex h-11 w-11 items-center justify-center rounded-2xl border border-blue-600/35 bg-white/90 text-blue-700 shadow-[0_10px_28px_rgba(15,23,42,0.14)] hover:border-blue-600 hover:bg-blue-600 hover:text-white dark:border-[#38BDF8]/40 dark:bg-[#111827]/90 dark:text-[#38BDF8] dark:shadow-[0_10px_30px_rgba(0,0,0,0.5)] dark:hover:border-[#38BDF8] dark:hover:bg-[#38BDF8] dark:hover:text-[#090C12] dark:hover:shadow-[0_0_25px_rgba(56,189,248,0.35)] backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 active:scale-95 cursor-pointer"
    >
      <ArrowUp size={20} strokeWidth={2} />
    </button>
  );
}

export default ScrollToTopButton;
