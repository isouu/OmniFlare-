import { ArrowRight } from 'lucide-react';
import Link from './Link.jsx';

const VARIANT_CLASSES = {
  primary:
    'group inline-flex items-center justify-center gap-2 min-h-[48px] px-6 rounded-[12px] font-medium text-[15px] whitespace-nowrap shrink-0 ' +
    'bg-[#39FF14] text-[#0B0F0E] ' +
    'hover:bg-[#FF6A00] hover:text-[#0B0F0E] hover:-translate-y-1 hover:shadow-[0_10px_24px_rgba(255,106,0,0.3)] active:translate-y-0 active:scale-[0.98] ' +
    'transition-all duration-200 ease-out cursor-pointer disabled:opacity-50 disabled:pointer-events-none',
  secondary:
    'group inline-flex items-center justify-center gap-2 min-h-[48px] px-6 rounded-[12px] font-medium text-[15px] whitespace-nowrap shrink-0 ' +
    'bg-transparent border border-[#39FF14]/55 text-[#F8FAFC] ' +
    'hover:border-[#39FF14] hover:bg-[#39FF14] hover:text-[#0B0F0E] hover:-translate-y-1 hover:shadow-[0_10px_24px_rgba(57,255,20,0.28)] active:translate-y-0 active:scale-[0.98] ' +
    'transition-all duration-200 ease-out cursor-pointer disabled:opacity-50 disabled:pointer-events-none',
  tertiary:
    'group inline-flex items-center gap-1.5 min-h-[40px] py-2 font-medium text-[15px] whitespace-nowrap shrink-0 ' +
    'text-[#39FF14] hover:text-[#F8FAFC] transition-colors duration-200 cursor-pointer',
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
