import { ArrowRight } from 'lucide-react';
import Link from './Link.jsx';

const VARIANT_CLASSES = {
  primary:
    'group inline-flex items-center justify-center gap-2 min-h-[48px] px-6 rounded-[12px] font-medium text-[15px] whitespace-nowrap shrink-0 ' +
    'bg-blue-600 text-white hover:bg-blue-700 hover:shadow-[0_10px_24px_rgba(37,99,235,0.28)] ' +
    'dark:bg-[#FFFFFF] dark:text-[#090C12] dark:hover:bg-[#38BDF8] dark:hover:text-[#090C12] dark:hover:shadow-[0_10px_24px_rgba(56,189,248,0.32)] ' +
    'hover:-translate-y-1 active:translate-y-0 active:scale-[0.98] ' +
    'transition-all duration-200 ease-out cursor-pointer disabled:opacity-50 disabled:pointer-events-none',
  secondary:
    'group inline-flex items-center justify-center gap-2 min-h-[48px] px-6 rounded-[12px] font-medium text-[15px] whitespace-nowrap shrink-0 ' +
    'bg-transparent border border-slate-300 text-slate-900 hover:border-blue-600 hover:bg-blue-600 hover:text-white hover:shadow-[0_10px_24px_rgba(37,99,235,0.22)] ' +
    'dark:border-white/25 dark:text-[#FFFFFF] dark:hover:border-[#38BDF8] dark:hover:bg-[#38BDF8] dark:hover:text-[#090C12] dark:hover:shadow-[0_10px_24px_rgba(56,189,248,0.28)] ' +
    'hover:-translate-y-1 active:translate-y-0 active:scale-[0.98] ' +
    'transition-all duration-200 ease-out cursor-pointer disabled:opacity-50 disabled:pointer-events-none',
  glass:
    'group inline-flex items-center justify-center gap-2 min-h-[48px] px-6 rounded-[12px] font-medium text-[15px] whitespace-nowrap shrink-0 ' +
    'bg-white/65 backdrop-blur-md border border-slate-300/80 text-slate-900 shadow-[0_8px_24px_rgba(15,23,42,0.06)] ' +
    'hover:bg-white/85 hover:border-blue-600/60 hover:text-blue-700 hover:shadow-[0_12px_28px_rgba(37,99,235,0.18)] ' +
    'dark:bg-white/[0.08] dark:backdrop-blur-md dark:border-white/20 dark:text-[#F8FAFC] dark:shadow-[0_8px_24px_rgba(0,0,0,0.28)] ' +
    'dark:hover:bg-white/[0.14] dark:hover:border-[#38BDF8]/60 dark:hover:text-[#38BDF8] dark:hover:shadow-[0_12px_28px_rgba(56,189,248,0.22)] ' +
    'hover:-translate-y-1 active:translate-y-0 active:scale-[0.98] ' +
    'transition-all duration-200 ease-out cursor-pointer disabled:opacity-50 disabled:pointer-events-none',
  tertiary:
    'group inline-flex items-center gap-1.5 min-h-[40px] py-2 font-medium text-[15px] whitespace-nowrap shrink-0 ' +
    'text-blue-700 hover:text-slate-900 dark:text-[#38BDF8] dark:hover:text-[#F8FAFC] transition-colors duration-200 cursor-pointer',
};

export function Button({
  variant = 'primary',
  to,
  href,
  children,
  className = '',
  showArrow = false,
  ...props
}) {
  const classes = `${VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary} ${className}`.trim();
  const content = (
    <>
      {children}
      {(variant === 'tertiary' || showArrow) && (
        <ArrowRight
          size={16}
          strokeWidth={1.75}
          className="transition-transform duration-200 group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1"
          aria-hidden="true"
        />
      )}
    </>
  );

  if (to || href) {
    return (
      <Link to={to || href} className={classes} {...props}>
        {content}
      </Link>
    );
  }

  return (
    <button className={classes} {...props}>
      {content}
    </button>
  );
}

export default Button;
