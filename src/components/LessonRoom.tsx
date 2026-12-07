import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { motion } from 'motion/react';
import { useEffect, useState } from 'react';
import type { Course } from '../types/tutor';
import type {
  LoadedCourseContent,
  LoadedCourseSlide,
} from '../lib/courseContent';
import { useCourseContent } from '../hooks/useCourseContent';
import { SketchBoardCanvas } from './SketchBoardRenderer';
import { SlideDescriptionPanel } from './SlideDescriptionPanel';
import { npcSpeechAudio } from '../utils/npcSpeechAudio';

interface LessonRoomProps {
  course: Course;
  onLeave: () => void;
}

type PlaybackState =
  | 'idle'
  | 'playing'
  | 'paused'
  | 'awaiting_description'
  | 'finished';

const CHAR_STREAM_MS = 38;
const POST_STREAM_READ_MS = 2800;

const STARBURST_ANGLES = [0, 45, 90, 135, 180, 225, 270, 315];

function AbstractMonochromeFigure({ isSpeaking }: { isSpeaking: boolean }) {
  return (
    <motion.div
      animate={
        isSpeaking
          ? {
              scale: [1, 1.2, 0.92, 1.15, 1],
              rotate: [0, 10, -6, 8, 0],
            }
          : { scale: 1, rotate: 0 }
      }
      transition={
        isSpeaking
          ? { repeat: Infinity, duration: 0.72, ease: 'easeInOut' }
          : { duration: 0.35, ease: 'easeOut' }
      }
      className="relative flex items-center justify-center"
    >
      <svg
        width="46"
        height="46"
        viewBox="0 0 64 64"
        fill="none"
        aria-hidden="true"
        className="relative"
      >
        <circle cx="32" cy="32" r="7.5" fill="#111827" />
        {STARBURST_ANGLES.map((angle, idx) => {
          const length = idx % 2 === 0 ? 19 : 15;
          const width = idx % 2 === 0 ? 6.2 : 5.4;
          return (
            <rect
              key={angle}
              x={32 - width / 2}
              y={32 - 6 - length}
              width={width}
              height={length}
              rx={width / 2}
              fill="#111827"
              transform={`rotate(${angle} 32 32)`}
            />
          );
        })}
      </svg>
    </motion.div>
  );
}

function LessonTopBar({
  course,
  onLeave,
  slideLabel,
}: {
  course: Course;
  onLeave: () => void;
  slideLabel: string;
}) {
  return (
    <header className="sticky top-0 z-20 bg-white border-b border-zinc-200 px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
      <div className="flex items-center gap-4 min-w-0">
        <button
          type="button"
          onClick={onLeave}
          className="inline-flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-zinc-700 hover:text-[#111827] hover:bg-zinc-100 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Quitter la salle</span>
        </button>

        <div className="h-5 w-px bg-zinc-200 hidden sm:block" aria-hidden="true" />

        <div className="min-w-0">
          <h1 className="text-sm sm:text-base font-semibold text-[#111827] truncate font-sans">
            {course.title}
          </h1>
          <p className="text-xs text-zinc-500 truncate">{course.discipline}</p>
        </div>
      </div>

      <div className="font-sans text-xs sm:text-sm font-medium text-zinc-500 tabular-nums whitespace-nowrap shrink-0">
        {slideLabel}
      </div>
    </header>
  );
}

function LessonStateScreen({
  course,
  onLeave,
  title,
  message,
  busy = false,
  actionLabel,
  onAction,
}: {
  course: Course;
  onLeave: () => void;
  title: string;
  message: string;
  busy?: boolean;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAFA]">
      <LessonTopBar
        course={course}
        onLeave={onLeave}
        slideLabel={busy ? 'Chargement du script' : 'Séance indisponible'}
      />

      <main className="flex-1 flex items-center justify-center px-4 py-10">
        <div
          className="w-full max-w-lg rounded-2xl border border-zinc-200 bg-white p-8 text-center shadow-xs"
          aria-busy={busy || undefined}
        >
          {busy && (
            <div
              className="mx-auto mb-5 h-8 w-8 animate-spin rounded-full border-2 border-zinc-200 border-t-[#1D4ED8]"
              aria-hidden="true"
            />
          )}
          <h2 className="text-xl font-semibold text-[#111827]">{title}</h2>
          <p className="mt-2 text-sm leading-relaxed text-zinc-600">{message}</p>
          {actionLabel && onAction && (
            <button
              type="button"
              onClick={onAction}
              className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#1D4ED8] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#1E40AF] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]"
            >
              {actionLabel}
            </button>
          )}
        </div>
      </main>
    </div>
  );
}

function LessonExperience({
  course,
  content,
  onLeave,
}: {
  course: Course;
  content: LoadedCourseContent;
  onLeave: () => void;
}) {
  const slides: LoadedCourseSlide[] = content.slides;

  const [playbackState, setPlaybackState] = useState<PlaybackState>('idle');
  const [slideIndex, setSlideIndex] = useState(0);
  const [phraseIndex, setPhraseIndex] = useState(0);
  const [revealedChars, setRevealedChars] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [inertInput, setInertInput] = useState('');

  useEffect(() => {
    setPlaybackState('idle');
    setSlideIndex(0);
    setPhraseIndex(0);
    setRevealedChars(0);
  }, [course.id]);

  const currentSlide = slides[slideIndex] ?? slides[0];
  const phrases = currentSlide.phrases;
  const currentPhrase = phrases[phraseIndex] ?? phrases[0];
  const fullPhraseText = currentPhrase?.text ?? '';
  const isStreaming =
    playbackState === 'playing' && revealedChars < fullPhraseText.length;
  const isLastSlide = slideIndex >= slides.length - 1;

  // Stream text character-by-character with Animal Crossing-style NPC blips.
  useEffect(() => {
    if (playbackState !== 'playing') {
      return;
    }

    if (revealedChars < fullPhraseText.length) {
      const timer = window.setTimeout(() => {
        const nextCount = revealedChars + 1;
        const character = fullPhraseText[revealedChars] ?? '';
        npcSpeechAudio.playSyllable(character, nextCount, isMuted);
        setRevealedChars(nextCount);
      }, CHAR_STREAM_MS);
      return () => window.clearTimeout(timer);
    }

    // Hold the phrase long enough to read before moving on.
    const dwellTimer = window.setTimeout(() => {
      if (phraseIndex + 1 < phrases.length) {
        setPhraseIndex((index) => index + 1);
        setRevealedChars(0);
      } else {
        setPlaybackState('awaiting_description');
      }
    }, POST_STREAM_READ_MS);

    return () => window.clearTimeout(dwellTimer);
  }, [
    playbackState,
    revealedChars,
    fullPhraseText,
    phraseIndex,
    phrases.length,
    slideIndex,
    isMuted,
  ]);

  const handlePlay = () => {
    npcSpeechAudio.unlock();
    if (playbackState === 'finished') {
      handleRestart();
      return;
    }
    if (playbackState === 'idle') {
      setSlideIndex(0);
      setPhraseIndex(0);
      setRevealedChars(0);
    }
    setPlaybackState('playing');
  };

  const handleContinueAfterDescription = () => {
    npcSpeechAudio.unlock();
    if (slideIndex + 1 < slides.length) {
      setSlideIndex((index) => index + 1);
      setPhraseIndex(0);
      setRevealedChars(0);
      setPlaybackState('playing');
    } else {
      setPlaybackState('finished');
    }
  };

  const handleTogglePlayPause = () => {
    npcSpeechAudio.unlock();
    if (playbackState === 'playing') {
      setPlaybackState('paused');
    } else if (playbackState === 'awaiting_description') {
      handleContinueAfterDescription();
    } else {
      handlePlay();
    }
  };

  const handleRestart = () => {
    npcSpeechAudio.unlock();
    setSlideIndex(0);
    setPhraseIndex(0);
    setRevealedChars(0);
    setPlaybackState('playing');
  };

  const handleSelectSlide = (index: number) => {
    if (index < 0 || index >= slides.length) return;
    npcSpeechAudio.unlock();
    setSlideIndex(index);
    setPhraseIndex(0);
    setRevealedChars(0);
    setPlaybackState('playing');
  };

  const visibleText =
    playbackState === 'idle' ? '' : fullPhraseText.slice(0, revealedChars);

  const playPauseLabel =
    playbackState === 'playing'
      ? 'Mettre en pause'
      : playbackState === 'awaiting_description'
        ? 'Passer à la diapositive suivante'
        : 'Reprendre la lecture';

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAFA]" data-testid="lesson-room">
      <LessonTopBar
        course={course}
        onLeave={onLeave}
        slideLabel={`Diapositive ${slideIndex + 1} sur ${slides.length}`}
      />

      <main className="flex-1 flex flex-col items-center justify-center px-4 sm:px-8 py-4 sm:py-6">
        <div className="w-full max-w-[1240px] mx-auto flex flex-col items-center gap-4">
          <p className="sr-only" aria-live="polite">
            {playbackState !== 'idle' &&
            revealedChars >= fullPhraseText.length
              ? fullPhraseText
              : ''}
          </p>

          {/* Large Landscape Slide Stage */}
          <section
            aria-label={`Diapositive ${slideIndex + 1} sur ${slides.length} : ${currentSlide.title}`}
            data-testid="lesson-slide-stage"
            className="w-full min-h-[440px] sm:min-h-[560px] lg:h-[calc(100vh-11.5rem)] lg:max-h-[680px] rounded-2xl border border-zinc-200 bg-white overflow-hidden flex flex-col shadow-xs"
          >
            {/* Distinct Isolated Slide Header */}
            <div
              data-testid="slide-header"
              className="px-6 sm:px-10 py-5 sm:py-6 border-b border-zinc-200 bg-[#FAFAFA]/80 shrink-0"
            >
              <div className="max-w-3xl">
                <p className="text-xs font-sans font-medium tracking-wide text-zinc-500">
                  Diapositive {slideIndex + 1} · {course.discipline}
                </p>
                <h2 className="mt-1 text-2xl sm:text-[32px] font-semibold text-[#111827] leading-tight">
                  {currentSlide.title}
                </h2>
                <p className="mt-1 text-sm sm:text-[15px] text-zinc-500">
                  {currentSlide.subtitle}
                </p>
              </div>
            </div>

            {/* Interactive Stage Area */}
            <div className="relative flex-1 w-full overflow-hidden bg-white flex flex-col lg:block">
              <div
                className="pointer-events-none flex items-center justify-center p-3 sm:p-4 lg:p-2 lg:absolute lg:inset-x-[21%] lg:top-2 lg:bottom-[96px]"
                style={{ backgroundColor: currentSlide.boardSpec.background }}
              >
                <SketchBoardCanvas
                  spec={currentSlide.boardSpec}
                  className="w-full h-full max-h-[280px] sm:max-h-[340px] lg:max-h-full"
                />
              </div>

              {playbackState === 'idle' ? (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 z-20 bg-white/60 backdrop-blur-[1px]">
                  <button
                    type="button"
                    onClick={handlePlay}
                    className="inline-flex items-center gap-2.5 px-8 py-4 rounded-full bg-[#111827] hover:bg-[#1D4ED8] text-white text-sm font-medium shadow-sm transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1D4ED8]"
                  >
                    <Play className="h-4 w-4 fill-current" />
                    <span>Play</span>
                  </button>
                  <p className="text-xs text-zinc-500 bg-white/95 px-3 py-1 rounded-md border border-zinc-200/70">
                    Lancer la présentation guidée ({slides.length} diapositives)
                  </p>
                </div>
              ) : (
                <>
                  {/* Mobile / Tablet (< lg): clean stacked bar below diagram */}
                  <div className="lg:hidden px-4 pb-5 pt-2 flex items-center justify-center gap-4 border-t border-zinc-100 bg-white">
                    <div className="shrink-0">
                      <AbstractMonochromeFigure isSpeaking={isStreaming} />
                    </div>
                    <div className="flex-1 max-w-md rounded-2xl border border-zinc-200 bg-white text-[#111827] px-4 py-3 text-sm leading-relaxed shadow-xs">
                      {visibleText}
                    </div>
                  </div>

                  {/* Desktop (lg+): animated figure gliding across zones */}
                  <DesktopFigure
                    activeSlot={getActiveSlot(slideIndex, phraseIndex)}
                    fullPhraseText={fullPhraseText}
                    visibleText={visibleText}
                    isStreaming={isStreaming}
                  />

                  {playbackState === 'awaiting_description' && (
                    <SlideDescriptionPanel
                      slideNumber={slideIndex + 1}
                      totalSlides={slides.length}
                      text={currentSlide.description}
                      isLast={isLastSlide}
                      onContinue={handleContinueAfterDescription}
                    />
                  )}
                </>
              )}
            </div>

            {/* Slide Bottom Navigation, Continue CTA & Audio Toggle */}
            <div className="relative z-10 px-6 sm:px-10 py-4 flex flex-wrap items-center justify-between gap-4 border-t border-zinc-100 bg-white shrink-0">
              <div className="flex items-center gap-2">
                {playbackState !== 'idle' &&
                  playbackState !== 'finished' &&
                  playbackState !== 'awaiting_description' && (
                  <button
                    type="button"
                    onClick={handleTogglePlayPause}
                    aria-label={playPauseLabel}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-zinc-200 bg-white text-[#111827] hover:bg-zinc-50 transition-colors cursor-pointer"
                  >
                    {playbackState === 'playing' ? (
                      <>
                        <Pause className="h-3.5 w-3.5" />
                        <span>Pause</span>
                      </>
                    ) : (
                      <>
                        <Play className="h-3.5 w-3.5 fill-current" />
                        <span>Reprendre</span>
                      </>
                    )}
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleRestart}
                  aria-label="Recommencer depuis la diapositive 1"
                  className="h-8 w-8 inline-flex items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-600 hover:text-[#111827] hover:bg-zinc-50 transition-colors cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>

                <button
                  type="button"
                  onClick={() => setIsMuted((prev) => !prev)}
                  aria-label={isMuted ? 'Activer le son' : 'Couper le son'}
                  title={isMuted ? 'Activer les sons' : 'Couper les sons'}
                  className="h-8 w-8 inline-flex items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-600 hover:text-[#111827] hover:bg-zinc-50 transition-colors cursor-pointer"
                >
                  {isMuted ? (
                    <VolumeX className="h-3.5 w-3.5" />
                  ) : (
                    <Volume2 className="h-3.5 w-3.5" />
                  )}
                </button>

                <div className="flex items-center gap-1 ml-1">
                  <button
                    type="button"
                    disabled={slideIndex === 0}
                    onClick={() => handleSelectSlide(slideIndex - 1)}
                    aria-label="Diapositive précédente"
                    className="h-8 w-8 inline-flex items-center justify-center rounded-lg text-zinc-600 hover:bg-zinc-100 disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>

                  {slides.map((slide, index) => {
                    const active = index === slideIndex;
                    return (
                      <button
                        key={slide.order}
                        type="button"
                        onClick={() => handleSelectSlide(index)}
                        aria-label={`Aller à la diapositive ${index + 1}`}
                        aria-current={active ? 'step' : undefined}
                        className={`h-7 min-w-7 px-2 text-xs font-sans font-medium tabular-nums rounded-md transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#111827] text-white'
                            : 'text-zinc-500 hover:bg-zinc-100 hover:text-[#111827]'
                        }`}
                      >
                        {index + 1}
                      </button>
                    );
                  })}

                  <button
                    type="button"
                    disabled={slideIndex >= slides.length - 1}
                    onClick={() => handleSelectSlide(slideIndex + 1)}
                    aria-label="Diapositive suivante"
                    className="h-8 w-8 inline-flex items-center justify-center rounded-lg text-zinc-600 hover:bg-zinc-100 disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-3">
                {playbackState === 'finished' && (
                  <button
                    type="button"
                    onClick={handleRestart}
                    className="inline-flex items-center gap-2 px-5 py-2 text-xs sm:text-sm font-medium text-white bg-[#111827] hover:bg-zinc-800 rounded-lg shadow-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Rejouer</span>
                  </button>
                )}
              </div>
            </div>
          </section>

          {/* Full-width rounded inert input bar directly below the slide */}
          <form onSubmit={(e) => e.preventDefault()} className="w-full">
            <label htmlFor="lesson-inert-input" className="sr-only">
              Barre de saisie
            </label>
            <input
              id="lesson-inert-input"
              type="text"
              value={inertInput}
              onChange={(e) => setInertInput(e.target.value)}
              placeholder="Écrire ici…"
              className="w-full rounded-full border border-zinc-200 bg-white px-6 py-3.5 text-sm text-[#111827] placeholder:text-zinc-400 shadow-xs focus:border-[#1D4ED8] focus:outline-none transition-colors"
            />
          </form>
        </div>
      </main>
    </div>
  );
}

type StageSlot = 'left' | 'bottom' | 'right';

const SLOT_ORDERS: StageSlot[][] = [
  ['left', 'bottom', 'right'],
  ['right', 'bottom', 'left'],
  ['left', 'right', 'bottom'],
  ['bottom', 'left', 'right'],
  ['left', 'bottom', 'right'],
];

const SLOT_COORDS: Record<StageSlot, { left: string; top: string }> = {
  left: { left: '10.5%', top: '32%' },
  bottom: { left: '38%', top: '89%' },
  right: { left: '89.5%', top: '32%' },
};

function getActiveSlot(slideIndex: number, phraseIndex: number): StageSlot {
  const slotOrder =
    SLOT_ORDERS[slideIndex % SLOT_ORDERS.length] ?? SLOT_ORDERS[0];
  return slotOrder[phraseIndex % slotOrder.length] ?? 'left';
}

function DesktopFigure({
  activeSlot,
  fullPhraseText,
  visibleText,
  isStreaming,
}: {
  activeSlot: StageSlot;
  fullPhraseText: string;
  visibleText: string;
  isStreaming: boolean;
}) {
  const activeCoords = SLOT_COORDS[activeSlot];

  return (
    <motion.div
      data-testid="monochrome-figure"
      initial={{
        opacity: 0,
        scale: 0.65,
        x: '-50%',
        y: '-50%',
        left: '50%',
        top: '89%',
      }}
      animate={{
        opacity: 1,
        scale: 1,
        x: '-50%',
        y: '-50%',
        left: activeCoords.left,
        top: activeCoords.top,
      }}
      transition={{ duration: 1.15, ease: [0.22, 1, 0.36, 1] }}
      className="hidden lg:flex absolute z-20 flex-col items-center"
    >
      <div
        data-testid="active-phrase-text"
        className={`absolute rounded-2xl border border-zinc-200 bg-white text-[#111827] px-4 py-3 text-[13.5px] leading-snug shadow-[0_12px_28px_-10px_rgba(17,24,39,0.12)] pointer-events-none ${
          activeSlot === 'bottom'
            ? 'left-full ml-3.5 top-1/2 -translate-y-1/2 lg:w-[330px] xl:w-[370px]'
            : 'top-full mt-3.5 left-1/2 -translate-x-1/2 lg:w-[188px] xl:w-[228px]'
        }`}
      >
        <div className="relative">
          <span className="invisible select-none" aria-hidden="true">
            {fullPhraseText}
          </span>
          <span className="absolute inset-0">
            {visibleText}
            {isStreaming && (
              <span
                aria-hidden="true"
                className="inline-block w-1.5 h-3.5 ml-1 align-middle rounded-xs bg-[#1D4ED8]/75"
              />
            )}
          </span>
        </div>
      </div>

      <AbstractMonochromeFigure isSpeaking={isStreaming} />
    </motion.div>
  );
}

export function LessonRoom({ course, onLeave }: LessonRoomProps) {
  const { status, content, message, retry } = useCourseContent(course);
  const expectedContentId = course.contentId || 'default';
  const contentMatchesCourse = content?.courseId === expectedContentId;

  if (status === 'loading' || (content && !contentMatchesCourse)) {
    return (
      <LessonStateScreen
        course={course}
        onLeave={onLeave}
        title="Préparation de la séance"
        message="Chargement du script et des planches de la séance…"
        busy
      />
    );
  }

  if (status === 'error' || !content) {
    return (
      <LessonStateScreen
        course={course}
        onLeave={onLeave}
        title="Séance indisponible"
        message={
          message ??
          'Le script ou l’une des planches de ce cours n’a pas pu être chargé.'
        }
        actionLabel="Réessayer"
        onAction={retry}
      />
    );
  }

  return (
    <LessonExperience
      key={course.id}
      course={course}
      content={content}
      onLeave={onLeave}
    />
  );
}
