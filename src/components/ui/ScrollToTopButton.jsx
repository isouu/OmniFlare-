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
      className={`fixed bottom-6 ${
        isAr ? 'left-6' : 'right-6'
      } z-50 flex h-11 w-11 items-center justify-center rounded-2xl border border-[#39FF14]/40 bg-[#141B19]/90 text-[#39FF14] shadow-[0_10px_30px_rgba(0,0,0,0.5)] backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:border-[#39FF14] hover:bg-[#39FF14] hover:text-[#0B0F0E] hover:shadow-[0_0_25px_rgba(57,255,20,0.35)] active:scale-95 cursor-pointer`}
    >
      <ArrowUp size={20} strokeWidth={2} />
    </button>
  );
}

export default ScrollToTopButton;
