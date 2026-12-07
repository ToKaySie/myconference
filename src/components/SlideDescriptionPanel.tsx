import { ArrowRight, Check, FileText } from 'lucide-react';
import { useEffect, useId, useRef } from 'react';

interface SlideDescriptionPanelProps {
  slideNumber: number;
  totalSlides: number;
  text: string;
  isLast: boolean;
  onContinue: () => void;
}

export function SlideDescriptionPanel({
  slideNumber,
  totalSlides,
  text,
  isLast,
  onContinue,
}: SlideDescriptionPanelProps) {
  const titleId = useId();
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    buttonRef.current?.focus();
  }, []);

  return (
    <div
      className="absolute inset-0 z-30 flex items-center justify-center bg-white/80 px-4 py-6 backdrop-blur-[2px]"
      data-testid="slide-description-overlay"
    >
      <section
        role="region"
        aria-labelledby={titleId}
        className="w-full max-w-xl max-h-full overflow-y-auto rounded-2xl border border-zinc-200 bg-white p-6 shadow-[0_24px_60px_-24px_rgba(17,24,39,0.35)] sm:p-7"
      >
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium tracking-wide text-zinc-500">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#1D4ED8]/10 px-2.5 py-1 text-[#1D4ED8]">
            <FileText className="h-3.5 w-3.5" aria-hidden="true" />
            Description
          </span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">
            Diapositive {slideNumber} sur {totalSlides}
          </span>
        </div>

        <h3
          id={titleId}
          className="mt-4 text-xl font-semibold leading-snug text-[#111827] sm:text-2xl"
        >
          Description de la diapositive
        </h3>

        <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-zinc-700 sm:text-[15px]">
          {text}
        </p>

        <div className="mt-6 flex justify-end">
          <button
            ref={buttonRef}
            type="button"
            onClick={onContinue}
            className="inline-flex items-center gap-2 rounded-lg bg-[#1D4ED8] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#1E40AF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8] cursor-pointer"
          >
            <span>{isLast ? 'Terminer la séance' : 'Continuer'}</span>
            {isLast ? (
              <Check className="h-4 w-4" aria-hidden="true" />
            ) : (
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </section>
    </div>
  );
}
