import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useApp } from '../../context/AppContext.jsx';
import { fetchPublishedProjects } from '../../lib/supabasePublic.js';
import Reveal from '../ui/Reveal.jsx';
import ProjectCard from './ProjectCard.jsx';

const AUTO_INTERVAL_MS = 3000;
const MANUAL_IDLE_RESUME_MS = 5000;

function getCardsPerView() {
  if (typeof window === 'undefined') return 1;
  if (window.innerWidth >= 1024) return 3;
  if (window.innerWidth >= 768) return 2;
  return 1;
}

export function ProjectsShowcase() {
  const { lang, dir, t } = useApp();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeSlide, setActiveSlide] = useState(0);
  const [cardsPerView, setCardsPerView] = useState(getCardsPerView);

  const wrapperRef = useRef(null);
  const trackRef = useRef(null);
  const slideRefs = useRef([]);

  // Pure JS auto-play & pause-state refs (no external libraries)
  const autoTimerRef = useRef(0);
  const idleTimerRef = useRef(0);
  const programmaticTimerRef = useRef(0);
  const isProgrammaticRef = useRef(false);
  const isHoveredRef = useRef(false);
  const isTouchedRef = useRef(false);
  const isFocusedRef = useRef(false);
  const isInViewRef = useRef(true);
  const isTabHiddenRef = useRef(
    typeof document !== 'undefined' ? document.hidden : false,
  );
  const isManualIdleRef = useRef(false);
  const activeSlideRef = useRef(0);

  useEffect(() => {
    let active = true;
    fetchPublishedProjects()
      .then((rows) => {
        if (active) setProjects(rows);
      })
      .catch(() => {
        if (active) setProjects([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const handleResize = () => {
      setCardsPerView(getCardsPerView());
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const useCarousel = projects.length >= 3;
  const totalPositions = useCarousel
    ? Math.max(1, projects.length - cardsPerView + 1)
    : 1;
  const clampedActiveSlide = Math.min(activeSlide, totalPositions - 1);

  useEffect(() => {
    activeSlideRef.current = clampedActiveSlide;
  }, [clampedActiveSlide]);

  const clearAutoTimer = useCallback(() => {
    if (autoTimerRef.current) {
      window.clearInterval(autoTimerRef.current);
      autoTimerRef.current = 0;
    }
  }, []);

  const scrollToSlide = useCallback(
    (targetIdx) => {
      const track = trackRef.current;
      if (!track || totalPositions <= 1) return;

      const clamped = ((targetIdx % totalPositions) + totalPositions) % totalPositions;
      const slideEl = slideRefs.current[clamped];
      if (!slideEl) return;

      const trackRect = track.getBoundingClientRect();
      const slideRect = slideEl.getBoundingClientRect();
      const isCenter = cardsPerView === 1;

      let delta = 0;
      if (isCenter) {
        delta =
          slideRect.left +
          slideRect.width / 2 -
          (trackRect.left + trackRect.width / 2);
      } else if (dir === 'rtl') {
        delta = slideRect.right - trackRect.right;
      } else {
        delta = slideRect.left - trackRect.left;
      }

      isProgrammaticRef.current = true;
      if (programmaticTimerRef.current) {
        window.clearTimeout(programmaticTimerRef.current);
      }
      programmaticTimerRef.current = window.setTimeout(() => {
        isProgrammaticRef.current = false;
        programmaticTimerRef.current = 0;
      }, 800);

      track.scrollTo({
        left: track.scrollLeft + delta,
        behavior: 'smooth',
      });

      activeSlideRef.current = clamped;
      setActiveSlide(clamped);
    },
    [cardsPerView, dir, totalPositions],
  );

  const canAutoPlay = useCallback(() => {
    if (!useCarousel || totalPositions <= 1) return false;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return false;
    }
    return (
      !isHoveredRef.current &&
      !isTouchedRef.current &&
      !isFocusedRef.current &&
      !isTabHiddenRef.current &&
      !isManualIdleRef.current &&
      isInViewRef.current
    );
  }, [totalPositions, useCarousel]);

  const syncAutoPlay = useCallback(() => {
    clearAutoTimer();
    if (!canAutoPlay()) return;

    autoTimerRef.current = window.setInterval(() => {
      if (!canAutoPlay()) {
        clearAutoTimer();
        return;
      }
      const nextIdx = (activeSlideRef.current + 1) % totalPositions;
      scrollToSlide(nextIdx);
    }, AUTO_INTERVAL_MS);
  }, [canAutoPlay, clearAutoTimer, scrollToSlide, totalPositions]);

  const markManualActivity = useCallback(() => {
    isManualIdleRef.current = true;
    clearAutoTimer();
    if (idleTimerRef.current) {
      window.clearTimeout(idleTimerRef.current);
    }
    idleTimerRef.current = window.setTimeout(() => {
      isManualIdleRef.current = false;
      idleTimerRef.current = 0;
      syncAutoPlay();
    }, MANUAL_IDLE_RESUME_MS);
  }, [clearAutoTimer, syncAutoPlay]);

  // IntersectionObserver + visibilitychange + initial auto-play lifecycle
  useEffect(() => {
    if (!useCarousel || totalPositions <= 1) {
      clearAutoTimer();
      return undefined;
    }

    const wrapper = wrapperRef.current;
    let observer = null;

    if (wrapper && typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          isInViewRef.current = Boolean(entry && entry.isIntersecting);
          syncAutoPlay();
        },
        { threshold: 0.15 },
      );
      observer.observe(wrapper);
    }

    const handleVisibilityChange = () => {
      isTabHiddenRef.current = document.hidden;
      syncAutoPlay();
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    syncAutoPlay();

    return () => {
      clearAutoTimer();
      if (idleTimerRef.current) {
        window.clearTimeout(idleTimerRef.current);
        idleTimerRef.current = 0;
      }
      if (programmaticTimerRef.current) {
        window.clearTimeout(programmaticTimerRef.current);
        programmaticTimerRef.current = 0;
      }
      if (observer) observer.disconnect();
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [clearAutoTimer, syncAutoPlay, totalPositions, useCarousel]);

  const handleTrackScroll = useCallback(() => {
    const track = trackRef.current;
    if (!track || !useCarousel || projects.length === 0) return;

    if (!isProgrammaticRef.current) {
      markManualActivity();
    }

    const trackRect = track.getBoundingClientRect();
    const isMobile = cardsPerView === 1;
    const targetAnchor = isMobile
      ? trackRect.left + trackRect.width / 2
      : dir === 'rtl'
        ? trackRect.right
        : trackRect.left;

    let closestIdx = 0;
    let closestDistance = Number.POSITIVE_INFINITY;

    for (let idx = 0; idx < totalPositions; idx += 1) {
      const slideEl = slideRefs.current[idx];
      if (!slideEl) continue;
      const rect = slideEl.getBoundingClientRect();
      const slideAnchor = isMobile
        ? rect.left + rect.width / 2
        : dir === 'rtl'
          ? rect.right
          : rect.left;
      const distance = Math.abs(slideAnchor - targetAnchor);
      if (distance < closestDistance) {
        closestDistance = distance;
        closestIdx = idx;
      }
    }

    activeSlideRef.current = closestIdx;
    setActiveSlide(closestIdx);
  }, [cardsPerView, dir, markManualActivity, projects.length, totalPositions, useCarousel]);

  const handleMouseEnter = () => {
    isHoveredRef.current = true;
    clearAutoTimer();
  };

  const handleMouseLeave = () => {
    isHoveredRef.current = false;
    syncAutoPlay();
  };

  const handleTouchStart = () => {
    isTouchedRef.current = true;
    markManualActivity();
  };

  const handleTouchEnd = () => {
    isTouchedRef.current = false;
    syncAutoPlay();
  };

  const handleFocusIn = () => {
    isFocusedRef.current = true;
    clearAutoTimer();
  };

  const handleFocusOut = (e) => {
    if (wrapperRef.current && !wrapperRef.current.contains(e.relatedTarget)) {
      isFocusedRef.current = false;
      syncAutoPlay();
    }
  };

  const handleManualWheelOrPointer = (e) => {
    // Horizontal wheel/trackpad or dragging the carousel track resets the 5s idle timer
    if (e.type === 'wheel' && Math.abs(e.deltaX) <= 2) return;
    markManualActivity();
  };

  const handleArrowClick = (targetIdx) => {
    scrollToSlide(targetIdx);
    markManualActivity();
  };

  const p = t.sections.projects;
  const PrevIcon = dir === 'rtl' ? ChevronRight : ChevronLeft;
  const NextIcon = dir === 'rtl' ? ChevronLeft : ChevronRight;

  if (loading) {
    return (
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3].map((n) => (
          <div
            key={n}
            className="glass-card h-80 animate-pulse border-slate-200 bg-slate-100/70 dark:border-white/10 dark:bg-white/[0.03]"
            aria-hidden="true"
          />
        ))}
      </div>
    );
  }

  if (projects.length === 0) {
    return (
      <div className="glass-card py-12 text-center">
        <p className="text-sm text-slate-600 dark:text-[#94A3B8]">{p.emptyList}</p>
      </div>
    );
  }

  // Fewer than 3 projects: render a normal responsive grid without carousel
  if (!useCarousel) {
    return (
      <Reveal>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {projects.map((project, idx) => (
            <ProjectCard key={project.id || idx} project={project} lang={lang} />
          ))}
        </div>
      </Reveal>
    );
  }

  return (
    <Reveal>
      <div
        ref={wrapperRef}
        className="relative"
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        onTouchCancel={handleTouchEnd}
        onFocus={handleFocusIn}
        onBlur={handleFocusOut}
      >
        {/* Pure-JS Horizontal Auto-Scrolling Carousel with CSS scroll-snap */}
        <div
          ref={trackRef}
          onScroll={handleTrackScroll}
          onWheel={handleManualWheelOrPointer}
          onPointerDown={handleManualWheelOrPointer}
          className="flex items-stretch gap-4 md:gap-6 overflow-x-auto snap-x snap-mandatory scroll-smooth pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {projects.map((project, idx) => (
            <div
              key={project.id || idx}
              ref={(el) => {
                slideRefs.current[idx] = el;
              }}
              className="w-[88%] sm:w-[72%] shrink-0 snap-center md:w-[calc((100%-1.5rem)/2)] md:snap-start lg:w-[calc((100%-3rem)/3)]"
            >
              <ProjectCard project={project} lang={lang} />
            </div>
          ))}
        </div>

        {/* Adaptive Carousel Navigation & Pagination */}
        {totalPositions > 1 && (
          <div className="mt-5 flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => handleArrowClick(clampedActiveSlide - 1)}
              aria-label={p.prevSlide}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-300 bg-white text-slate-900 hover:border-blue-600 hover:text-blue-700 hover:shadow-[0_0_16px_rgba(37,99,235,0.2)] dark:border-white/15 dark:bg-[#111827] dark:text-[#F8FAFC] dark:hover:border-[#38BDF8] dark:hover:text-[#38BDF8] dark:hover:shadow-[0_0_16px_rgba(56,189,248,0.28)] transition-all duration-200 cursor-pointer"
            >
              <PrevIcon size={18} />
            </button>

            <div className="flex items-center gap-2" role="tablist" aria-label={p.name}>
              {Array.from({ length: totalPositions }, (_, idx) => {
                const isActive = idx === clampedActiveSlide;
                return (
                  <button
                    key={idx}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    aria-label={`${p.goToSlide} ${idx + 1}`}
                    onClick={() => handleArrowClick(idx)}
                    className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                      isActive
                        ? 'w-7 bg-blue-600 dark:bg-[#38BDF8] shadow-[0_0_12px_rgba(37,99,235,0.35)] dark:shadow-[0_0_12px_rgba(56,189,248,0.5)]'
                        : 'w-2 bg-slate-300 hover:bg-slate-400 dark:bg-white/25 dark:hover:bg-white/45'
                    }`}
                  />
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => handleArrowClick(clampedActiveSlide + 1)}
              aria-label={p.nextSlide}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-300 bg-white text-slate-900 hover:border-blue-600 hover:text-blue-700 hover:shadow-[0_0_16px_rgba(37,99,235,0.2)] dark:border-white/15 dark:bg-[#111827] dark:text-[#F8FAFC] dark:hover:border-[#38BDF8] dark:hover:text-[#38BDF8] dark:hover:shadow-[0_0_16px_rgba(56,189,248,0.28)] transition-all duration-200 cursor-pointer"
            >
              <NextIcon size={18} />
            </button>
          </div>
        )}
      </div>
    </Reveal>
  );
}

export default ProjectsShowcase;
