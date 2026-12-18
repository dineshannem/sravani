import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Layers, List, Sparkles } from 'lucide-react';
import { GIFT_RECEIVER_NAME, SECRET_SANTA_QUOTES } from '../data/quotes';

interface QuoteRevealCardProps {
  currentIndex: number;
  onPrev: () => void;
  onNext: () => void;
  onSelectIndex: (index: number) => void;
  onOpenClue: () => void;
  onFinish: () => void;
  reducedMotion?: boolean;
}

export function QuoteRevealCard({
  currentIndex,
  onPrev,
  onNext,
  onSelectIndex,
  onOpenClue,
  onFinish,
  reducedMotion = false,
}: QuoteRevealCardProps) {
  const total = SECRET_SANTA_QUOTES.length;
  const quote = SECRET_SANTA_QUOTES[currentIndex];
  const words = quote.split(' ');
  const isFirst = currentIndex === 0;
  const isLast = currentIndex === total - 1;

  const prevIdxRef = useRef(currentIndex);
  const direction = currentIndex >= prevIdxRef.current ? 1 : -1;
  useEffect(() => {
    prevIdxRef.current = currentIndex;
  }, [currentIndex]);

  const cardRef = useRef<HTMLDivElement | null>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });
  const [showAllQuotes, setShowAllQuotes] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') {
        if (isLast) onFinish();
        else onNext();
      } else if (e.key === 'ArrowLeft' && !isFirst) {
        onPrev();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isFirst, isLast, onFinish, onNext, onPrev]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reducedMotion || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - py) * 7,
      ry: (px - 0.5) * 9,
      gx: px * 100,
      gy: py * 100,
      active: true,
    });
  };

  const handlePointerLeave = () => {
    setTilt((prev) => ({ ...prev, rx: 0, ry: 0, active: false }));
  };

  return (
    <div
      className="relative z-30 mx-auto flex w-full max-w-2xl flex-col items-center px-4"
      style={{ perspective: '1100px' }}
    >
      <div className="relative w-full">
        {/* Stacked Card Deck Depth Layers */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-6 -bottom-3 h-8 rounded-b-2xl border border-[#E6C27A]/18 bg-[#08130E]/90 shadow-xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-3 -bottom-1.5 h-8 rounded-b-2xl border border-[#E6C27A]/26 bg-[#0B1B14]/95 shadow-xl"
        />

        {/* Interactive 3D Tilting Card Frame */}
        <motion.div
          ref={cardRef}
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
          animate={
            reducedMotion
              ? undefined
              : { rotateX: tilt.rx, rotateY: tilt.ry }
          }
          transition={{ type: 'spring', stiffness: 220, damping: 24, mass: 0.6 }}
          className="relative w-full overflow-hidden rounded-2xl p-[1.5px] shadow-[0_28px_80px_rgba(0,0,0,0.85)]"
        >
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute -inset-[120%] ${reducedMotion ? '' : 'animate-border-sweep'}`}
            style={{
              background:
                'conic-gradient(from 0deg, transparent 0deg, rgba(230,194,122,0.9) 55deg, rgba(185,43,62,0.55) 115deg, transparent 175deg, rgba(230,194,122,0.6) 260deg, transparent 360deg)',
            }}
          />

          {/* Card Interior */}
          <div className="luxury-surface relative overflow-hidden rounded-[15px] px-6 py-8 sm:px-11 sm:py-10">
            {/* Inner Double Hairline Museum Frame */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-2.5 rounded-[10px] border border-[#E6C27A]/15"
            />

            {/* Cursor-following Champagne Spotlight Sheen */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 transition-opacity duration-300"
              style={{
                opacity: tilt.active && !reducedMotion ? 1 : 0,
                background: `radial-gradient(circle 240px at ${tilt.gx}% ${tilt.gy}%, rgba(230, 194, 122, 0.14), transparent 70%)`,
              }}
            />

            {/* Diagonal Gold Sheen Sweep on Quote Change */}
            {!reducedMotion && (
              <motion.div
                key={`sheen-${currentIndex}`}
                aria-hidden="true"
                initial={{ x: '-120%', opacity: 0.55 }}
                animate={{ x: '220%', opacity: 0 }}
                transition={{ duration: 1.05, ease: [0.16, 1, 0.3, 1] }}
                className="pointer-events-none absolute inset-y-0 left-0 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-[#FFF4D8]/16 to-transparent"
              />
            )}

            {/* Delicate Gold Corner Filigrees */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-4 left-4 h-4 w-4 border-t border-l border-[#E6C27A]/45"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-4 right-4 h-4 w-4 border-t border-r border-[#E6C27A]/45"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute bottom-4 left-4 h-4 w-4 border-b border-l border-[#E6C27A]/45"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute right-4 bottom-4 h-4 w-4 border-r border-b border-[#E6C27A]/45"
            />

            {/* Card Header Metadata + Wax Seal Medallion */}
            <div className="relative mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-[#E6C27A]/15 pb-4 text-xs tracking-[0.2em] text-[#E6C27A]/85 uppercase">
              <div className="flex items-center gap-3">
                <div className="h-7 w-7 shrink-0 overflow-hidden rounded-full border border-[#E6C27A]/55 bg-[#0A1711]">
                  <img
                    src="/src/assets/images/gold_wax_seal_emblem_1797412509345.jpg"
                    alt="Wax seal emblem"
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover scale-110"
                  />
                </div>
                <span>For {GIFT_RECEIVER_NAME}</span>
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setShowAllQuotes((v) => !v)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[#E6C27A]/35 bg-[#0B1B14] px-2.5 py-1 text-[11px] font-medium tracking-wider text-[#F7E7CE] transition-colors hover:border-[#E6C27A] hover:text-[#FFF4D8] whitespace-nowrap shrink-0"
                >
                  {showAllQuotes ? (
                    <>
                      <Layers className="h-3.5 w-3.5 text-[#E6C27A]" aria-hidden="true" />
                      <span>Card View</span>
                    </>
                  ) : (
                    <>
                      <List className="h-3.5 w-3.5 text-[#E6C27A]" aria-hidden="true" />
                      <span>View All 15</span>
                    </>
                  )}
                </button>
                <span className="font-semibold tabular-nums text-[#FFF4D8]">
                  {currentIndex + 1} / {total}
                </span>
              </div>
            </div>

          {showAllQuotes ? (
            <div className="relative max-h-[380px] space-y-2.5 overflow-y-auto pr-1.5 text-left">
              {SECRET_SANTA_QUOTES.map((item, idx) => {
                const isActive = idx === currentIndex;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      onSelectIndex(idx);
                      setShowAllQuotes(false);
                    }}
                    className={`flex w-full cursor-pointer items-start gap-3 rounded-xl border px-4 py-3 text-left transition-colors ${
                      isActive
                        ? 'border-[#E6C27A]/70 bg-[#122C20]/90'
                        : 'border-[#E6C27A]/20 bg-[#08130E]/85 hover:border-[#E6C27A]/50'
                    }`}
                  >
                    <span className="mt-0.5 shrink-0 font-semibold tabular-nums text-xs text-[#E6C27A]">
                      {String(idx + 1).padStart(2, '0')}.
                    </span>
                    <span className="font-editorial text-lg leading-snug font-medium text-[#FFF6DF] sm:text-xl">
                      “{item}”
                    </span>
                  </button>
                );
              })}
              <p className="pt-2 text-center text-xs tracking-[0.2em] text-[#E6C27A] uppercase">
                — Warmest wishes for {GIFT_RECEIVER_NAME}, from your Secret Santa
              </p>
            </div>
          ) : (
            <>
              {/* Kinetic Word-by-Word Animated Quote Display */}
              <div className="relative flex min-h-[165px] items-center justify-center sm:min-h-[190px]">
                <AnimatePresence mode="wait" custom={direction}>
                  <motion.blockquote
                    key={currentIndex}
                    custom={direction}
                    initial={
                      reducedMotion
                        ? { opacity: 1 }
                        : { opacity: 0, x: direction * 24, y: 10 }
                    }
                    animate={{ opacity: 1, x: 0, y: 0 }}
                    exit={
                      reducedMotion
                        ? { opacity: 0 }
                        : { opacity: 0, x: direction * -24, y: -8 }
                    }
                    transition={{ duration: 0.36, ease: [0.16, 1, 0.3, 1] }}
                    className="font-editorial text-center text-2xl leading-snug font-semibold italic text-[#FFF6DF] [text-shadow:0_2px_24px_rgba(230,194,122,0.34)] sm:text-3xl md:text-[2.15rem]"
                  >
                    <span className="text-[#E6C27A]">“</span>
                    {words.map((word, wIdx) => (
                      <motion.span
                        key={`${currentIndex}-${wIdx}`}
                        initial={
                          reducedMotion
                            ? { opacity: 1 }
                            : { opacity: 0, y: 8 }
                        }
                        animate={{ opacity: 1, y: 0 }}
                        transition={{
                          delay: reducedMotion ? 0 : 0.025 * wIdx,
                          duration: 0.28,
                          ease: [0.16, 1, 0.3, 1],
                        }}
                        className="inline-block text-[#FFF6DF]"
                      >
                        {word}
                        {wIdx < words.length - 1 ? '\u00A0' : ''}
                      </motion.span>
                    ))}
                    <span className="text-[#E6C27A]">”</span>
                  </motion.blockquote>
                </AnimatePresence>
              </div>

              {isLast && (
                <motion.p
                  initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3, duration: 0.45 }}
                  className="mt-2 text-center text-xs tracking-[0.2em] text-[#E6C27A] uppercase"
                >
                  — Warmest wishes for {GIFT_RECEIVER_NAME}, from your Secret Santa
                </motion.p>
              )}
            </>
          )}

          {/* Interactive Progress Segments */}
          <div
            className="relative mt-7 flex items-center justify-center gap-1.5"
            role="tablist"
            aria-label="Message progress"
          >
            {SECRET_SANTA_QUOTES.map((_, idx) => {
              const active = idx === currentIndex;
              const visited = idx < currentIndex;
              return (
                <button
                  key={idx}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-label={`Message ${idx + 1} of ${total}`}
                  onClick={() => onSelectIndex(idx)}
                  className={`h-1.5 cursor-pointer rounded-full transition-all duration-300 focus-visible:outline-2 focus-visible:outline-[#E6C27A] ${
                    active
                      ? 'w-7 bg-[#E6C27A] shadow-[0_0_12px_rgba(230,194,122,0.85)]'
                      : visited
                        ? 'w-2.5 bg-[#E6C27A]/55 hover:bg-[#E6C27A]/80'
                        : 'w-2 bg-[#E6C27A]/20 hover:bg-[#E6C27A]/45'
                  }`}
                />
              );
            })}
          </div>

          {/* Navigation Controls */}
          <div className="relative mt-8 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={onPrev}
              disabled={isFirst}
              className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-lg border border-[#E6C27A]/25 bg-[#0A1711]/70 px-4 py-2 text-sm font-medium text-[#F7E7CE] transition-all hover:scale-[1.02] hover:border-[#E6C27A]/60 hover:bg-[#11261C] focus-visible:outline-2 focus-visible:outline-[#E6C27A] disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:scale-100 whitespace-nowrap shrink-0"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              <span>Previous</span>
            </button>

            {isLast ? (
              <button
                type="button"
                onClick={onFinish}
                className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-lg border border-[#FFF2CC]/70 bg-gradient-to-r from-[#8E182B] via-[#A91F36] to-[#8E182B] px-6 py-2 text-sm font-semibold text-[#FFF4D8] shadow-[0_0_28px_rgba(230,194,122,0.35)] transition-all hover:scale-[1.03] hover:shadow-[0_0_40px_rgba(230,194,122,0.58)] focus-visible:outline-2 focus-visible:outline-[#E6C27A] whitespace-nowrap shrink-0"
              >
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                <span>Unveil Grand Finale</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onNext}
                className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-lg border border-[#E6C27A]/60 bg-gradient-to-r from-[#5E101D] to-[#7A1624] px-6 py-2 text-sm font-semibold text-[#FFF4D8] shadow-[0_0_24px_rgba(230,194,122,0.22)] transition-all hover:scale-[1.03] hover:border-[#FFF2CC] hover:shadow-[0_0_36px_rgba(230,194,122,0.45)] focus-visible:outline-2 focus-visible:outline-[#E6C27A] whitespace-nowrap shrink-0"
              >
                <span>Next Message</span>
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      </motion.div>
    </div>

      {/* Mystery Clue & Funny Challenge Trigger */}
      <motion.div
        initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.25, duration: 0.5 }}
        className="mt-6 flex flex-col items-center text-center"
      >
        <button
          type="button"
          onClick={onOpenClue}
          className="inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-full border border-[#E6C27A]/35 bg-[#08120E]/85 px-6 py-2.5 text-sm font-medium tracking-wide text-[#E6C27A] transition-all duration-200 hover:scale-[1.02] hover:border-[#E6C27A] hover:bg-[#10241B] hover:text-[#FFF4D8] hover:shadow-[0_0_28px_rgba(230,194,122,0.28)] focus-visible:outline-2 focus-visible:outline-[#E6C27A] whitespace-nowrap shrink-0"
        >
          CAN YOU GUESS YOUR SECRET SANTA? 🕵️
        </button>
        <p className="mt-2 text-xs tracking-wide text-[#A8B5AD]">
          Funny Challenge: <span className="text-[#E6C27A]">Find me if you can!</span> (Spoiler: stealth level 1000)
        </p>
      </motion.div>
    </div>
  );
}
