import { LifeBuoy, Lock, ShieldCheck, Zap } from 'lucide-react';
import { useApp } from '../../context/AppContext.jsx';

export function TrustBadges({ align = 'center', className = '' }) {
  const { t } = useApp();
  const b = t.trustBadges;
  if (!b) return null;

  const items = [
    { key: 'fast', Icon: Zap, label: b.fastDelivery },
    { key: 'support', Icon: LifeBuoy, label: b.postSupport },
    { key: 'warranty', Icon: ShieldCheck, label: b.warrantyMonth },
    { key: 'secure', Icon: Lock, label: b.securePayment },
  ];

  const alignClass = align === 'start' ? 'justify-start' : 'justify-center';

  return (
    <div
      className={`flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-slate-600 dark:text-[#94A3B8] ${alignClass} ${className}`}
    >
      {items.map(({ key, Icon, label }) => (
        <span key={key} className="inline-flex items-center gap-1.5">
          <Icon
            size={14}
            strokeWidth={1.9}
            className="shrink-0 text-blue-600 dark:text-[#38BDF8]"
            aria-hidden="true"
          />
          <span>{label}</span>
        </span>
      ))}
    </div>
  );
}

export default TrustBadges;
