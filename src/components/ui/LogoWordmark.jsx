import { useEffect, useRef, useState } from 'react';
import BrandMark from './BrandMark.jsx';

export function LogoWordmark({ size = 34, textClass = 'text-lg' }) {
  const [spinning, setSpinning] = useState(false);
  const timerRef = useRef(0);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  const handleTouchSpin = () => {
    if (timerRef.current) window.clearTimeout(timerRef.current);
    setSpinning(false);
    window.requestAnimationFrame(() => {
      setSpinning(true);
      timerRef.current = window.setTimeout(() => {
        setSpinning(false);
        timerRef.current = 0;
      }, 620);
    });
  };

  return (
    <span
      dir="ltr"
      onTouchStart={handleTouchSpin}
      className={`inline-flex items-center gap-[10px] whitespace-nowrap shrink-0 select-none ${
        spinning ? 'logo-symbol-spinning' : ''
      }`}
    >
      <BrandMark size={size} />
      <span className={`font-logo inline-block -skew-x-6 font-bold tracking-[0.04em] ${textClass}`}>
        <span className="text-slate-900 dark:text-[#FFFFFF]">Omni</span>
        <span className="text-blue-600 dark:text-[#38BDF8]">Flare</span>
      </span>
    </span>
  );
}

export default LogoWordmark;
