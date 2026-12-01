import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { createPortal } from 'react-dom';
import { ArrowUpRight, BookOpen } from 'lucide-react';
import type { GlossaryEntry } from '../types/ccna';
import { formatGlossarySummary, tokenizeWithGlossary } from '../utils/glossaryMatcher';
import { useGlossary } from './GlossaryContext';

interface GlossaryTermProps {
  label: string;
  entry: GlossaryEntry;
}

function GlossaryTerm({ label, entry }: GlossaryTermProps) {
  const { onOpenTermInGlossary } = useGlossary();
  const [open, setOpen] = useState(false);
  const [coords, setCoords] = useState<{ top: number; left: number; placement: 'top' | 'bottom' }>({
    top: 0,
    left: 0,
    placement: 'top',
  });

  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const tooltipRef = useRef<HTMLDivElement | null>(null);
  const closeTimerRef = useRef<number | null>(null);
  const tooltipId = useId();

  const clearCloseTimer = () => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  const scheduleClose = () => {
    clearCloseTimer();
    closeTimerRef.current = window.setTimeout(() => {
      setOpen(false);
    }, 180);
  };

  const updatePosition = useCallback(() => {
    const trigger = triggerRef.current;
    if (!trigger) return;
    const rect = trigger.getBoundingClientRect();
    const tooltipWidth = Math.min(320, window.innerWidth - 24);
    const tooltipHeight = tooltipRef.current?.offsetHeight ?? 140;
    const margin = 12;

    const spaceAbove = rect.top;
    const placement: 'top' | 'bottom' =
      spaceAbove >= tooltipHeight + 16 ? 'top' : 'bottom';

    const rawTop =
      placement === 'top' ? rect.top - tooltipHeight - 10 : rect.bottom + 10;
    const clampedTop = Math.max(
      margin,
      Math.min(window.innerHeight - tooltipHeight - margin, rawTop)
    );

    const centerLeft = rect.left + rect.width / 2 - tooltipWidth / 2;
    const clampedLeft = Math.max(
      margin,
      Math.min(window.innerWidth - tooltipWidth - margin, centerLeft)
    );

    setCoords({ top: clampedTop, left: clampedLeft, placement });
  }, []);

  useLayoutEffect(() => {
    if (!open) return;
    updatePosition();
    const onScrollOrResize = () => updatePosition();
    window.addEventListener('resize', onScrollOrResize);
    window.addEventListener('scroll', onScrollOrResize, true);
    return () => {
      window.removeEventListener('resize', onScrollOrResize);
      window.removeEventListener('scroll', onScrollOrResize, true);
    };
  }, [open, updatePosition]);

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (
        triggerRef.current?.contains(target) ||
        tooltipRef.current?.contains(target)
      ) {
        return;
      }
      setOpen(false);
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  useEffect(() => () => clearCloseTimer(), []);

  const summary = formatGlossarySummary(entry);

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        data-glossary-term={entry.termino}
        aria-describedby={open ? tooltipId : undefined}
        aria-expanded={open}
        onClick={(e) => {
          e.stopPropagation();
          clearCloseTimer();
          setOpen((prev) => !prev);
        }}
        onMouseEnter={() => {
          clearCloseTimer();
          setOpen(true);
        }}
        onMouseLeave={scheduleClose}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            clearCloseTimer();
            setOpen((prev) => !prev);
          }
        }}
        className="inline font-inherit text-inherit underline decoration-dotted decoration-blue-500/80 dark:decoration-cyan-400/80 decoration-2 underline-offset-4 hover:text-blue-700 dark:hover:text-cyan-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:rounded-sm cursor-help transition-colors"
      >
        {label}
      </button>

      {open &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            ref={tooltipRef}
            id={tooltipId}
            role="tooltip"
            onMouseEnter={clearCloseTimer}
            onMouseLeave={scheduleClose}
            style={{
              position: 'fixed',
              top: `${coords.top}px`,
              left: `${coords.left}px`,
              width: 'min(320px, calc(100vw - 24px))',
            }}
            className="z-50 rounded-2xl bg-slate-900 dark:bg-slate-800 text-slate-50 border border-slate-700 dark:border-slate-600 shadow-xl p-3.5 text-left animate-pop-in"
          >
            <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-cyan-300 mb-1.5">
              <span className="inline-flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5" />
                Nivel {entry.nivel} · {entry.categoria}
              </span>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setOpen(false);
                  onOpenTermInGlossary(entry.termino);
                }}
                className="inline-flex items-center gap-0.5 text-amber-300 hover:text-amber-200 underline underline-offset-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 rounded-sm whitespace-nowrap shrink-0"
              >
                <span>Ver más</span>
                <ArrowUpRight className="w-3 h-3" />
              </button>
            </div>
            <p className="text-xs sm:text-[13px] leading-relaxed text-slate-100 line-clamp-4">
              {summary}
            </p>
          </div>,
          document.body
        )}
    </>
  );
}

interface GlossaryTextProps {
  text: string;
  maxHighlights?: number;
}

export function GlossaryText({ text, maxHighlights = 6 }: GlossaryTextProps) {
  const { entries } = useGlossary();

  const segments = useMemo(
    () => tokenizeWithGlossary(text, entries, maxHighlights),
    [text, entries, maxHighlights]
  );

  return (
    <>
      {segments.map((seg, idx) =>
        seg.entry ? (
          <GlossaryTerm
            key={`${seg.entry.termino}-${idx}`}
            label={seg.text}
            entry={seg.entry}
          />
        ) : (
          <span key={idx}>{seg.text}</span>
        )
      )}
    </>
  );
}
