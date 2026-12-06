import { Clock, MapPin, Navigation } from 'lucide-react';
import { useApp } from '../../context/AppContext.jsx';
import Reveal from '../ui/Reveal.jsx';
import ContentSection from './ContentSection.jsx';

export function WhereWeAreSection() {
  const { t } = useApp();
  const loc = t.sections.location;

  return (
    <ContentSection
      id="where-we-are"
      kicker={loc.name}
      title={loc.title}
      description={loc.description}
    >
      <div className="grid gap-6 lg:grid-cols-12">
        <Reveal className="lg:col-span-6">
          <div className="glass-card glass-card-interactive h-full space-y-5">
            <div className="flex items-start gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-[#141B19] text-[#39FF14]">
                <MapPin size={20} strokeWidth={1.75} />
              </div>
              <div>
                <p className="text-xs font-medium text-[#94A3B8]">{loc.addressLabel}</p>
                <p className="mt-1 text-base font-medium text-[#F8FAFC]">{loc.addressValue}</p>
              </div>
            </div>

            <div className="flex items-start gap-4 border-t border-white/10 pt-5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-[#141B19] text-[#39FF14]">
                <Clock size={19} strokeWidth={1.75} />
              </div>
              <div>
                <p className="text-xs font-medium text-[#94A3B8]">{loc.hoursLabel}</p>
                <p className="mt-1 text-base font-medium text-[#F8FAFC]">{loc.hoursValue}</p>
              </div>
            </div>

            <div className="flex items-start gap-4 border-t border-white/10 pt-5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-[#141B19] text-[#39FF14]">
                <Navigation size={19} strokeWidth={1.75} />
              </div>
              <div>
                <p className="text-xs font-medium text-[#94A3B8]">{loc.availabilityLabel}</p>
                <p className="mt-1 text-base font-medium text-[#F8FAFC]">{loc.availabilityValue}</p>
              </div>
            </div>
          </div>
        </Reveal>

        {/* Clean Algeria Location Spot Card */}
        <Reveal delay={80} className="lg:col-span-6">
          <div className="glass-card glass-card-interactive group relative flex h-full min-h-[260px] flex-col items-center justify-center bg-[#141B19] text-center">
            <span
              aria-hidden="true"
              className="absolute top-4 ltr:right-4 rtl:left-4 h-1.5 w-1.5 rounded-full bg-[#FF6A00]/60 transition-colors duration-300 group-hover:bg-[#FF6A00]"
            />
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[#39FF14]/40 bg-[#0B0F0E] text-[#39FF14] transition-colors duration-300 group-hover:border-[#39FF14]">
              <MapPin size={26} strokeWidth={1.75} />
            </div>
            <p className="mt-4 font-logo text-base font-bold text-[#F8FAFC]">
              Omni<span className="text-[#39FF14]">Flare</span>
            </p>
            <p className="mt-1.5 text-sm font-medium text-[#F8FAFC]">{loc.addressValue}</p>
            <p className="mt-1 text-xs text-[#94A3B8]">{loc.availabilityValue}</p>
          </div>
        </Reveal>
      </div>
    </ContentSection>
  );
}

export default WhereWeAreSection;
