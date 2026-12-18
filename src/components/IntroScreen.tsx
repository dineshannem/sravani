import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import gsap from 'gsap';
import { ChristmasTree } from './ChristmasTree';
import { GIFT_RECEIVER_NAME } from '../data/quotes';

interface IntroScreenProps {
  onEnter: () => void;
  onJumpToSwap?: () => void;
  onJumpToEggHunt?: () => void;
  reducedMotion?: boolean;
}

const HEADING_TEXT = 'SOMEONE HAS A SURPRISE FOR YOU...';

export function IntroScreen({
  onEnter,
  onJumpToSwap,
  onJumpToEggHunt,
  reducedMotion = false,
}: IntroScreenProps) {
  const [typedLength, setTypedLength] = useState(reducedMotion ? HEADING_TEXT.length : 0);
  const [isEntering, setIsEntering] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const flashRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (reducedMotion) {
      setTypedLength(HEADING_TEXT.length);
      return;
    }

    let current = 0;
    const startDelay = window.setTimeout(() => {
      const interval = window.setInterval(() => {
        current += 1;
        setTypedLength(current);
        if (current >= HEADING_TEXT.length) {
          window.clearInterval(interval);
        }
      }, 52);

      return () => window.clearInterval(interval);
    }, 450);

    return () => window.clearTimeout(startDelay);
  }, [reducedMotion]);

  const handleEnterClick = () => {
    if (isEntering) return;
    setIsEntering(true);

    if (reducedMotion || !rootRef.current) {
      onEnter();
      return;
    }

    const tl = gsap.timeline({
      onComplete: () => {
        onEnter();
      },
    });

    tl.to(rootRef.current, {
      scale: 1.14,
      opacity: 0,
      duration: 0.95,
      ease: 'power3.inOut',
    }).to(
      flashRef.current,
      {
        opacity: 0.9,
        scale: 1.5,
        duration: 0.55,
        ease: 'power2.out',
      },
      0.15,
    );
  };

  const typingComplete = typedLength >= HEADING_TEXT.length;

  return (
    <section
      ref={rootRef}
      className="relative z-30 flex min-h-screen w-full flex-col items-center justify-center px-6 py-16 text-center"
    >
      {/* Radial transition bloom */}
      <div
        ref={flashRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-40 opacity-0"
        style={{
          background:
            'radial-gradient(circle at center, rgba(255, 240, 200, 0.72) 0%, rgba(230, 194, 122, 0.28) 38%, transparent 70%)',
        }}
      />

      {/* Atmospheric Christmas Tree Silhouette behind hero copy */}
      <motion.div
        initial={reducedMotion ? { opacity: 0.78 } : { opacity: 0, scale: 0.94 }}
        animate={{ opacity: 0.88, scale: 1 }}
        transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
        className="relative mb-3 h-52 w-40 sm:h-60 sm:w-48"
      >
        <ChristmasTree variant="silhouette" reducedMotion={reducedMotion} />
      </motion.div>

      {/* Luxury Wax Seal Crest */}
      <motion.div
        initial={reducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.85 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.25, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        className="mb-4 flex items-center justify-center"
      >
        <div className="relative h-14 w-14 overflow-hidden rounded-full border border-[#E6C27A]/60 bg-[#0A1711] shadow-[0_0_28px_rgba(230,194,122,0.35)]">
          <img
            src="/src/assets/images/gold_wax_seal_emblem_1797412509345.jpg"
            alt="Golden snowflake wax seal crest"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover scale-110"
          />
        </div>
      </motion.div>

      {/* Typewriter Editorial Heading */}
      <div className="mx-auto max-w-3xl">
        <p className="mb-3 text-xs tracking-[0.28em] text-[#E6C27A]/90 uppercase">
          A Private 10th-Class Holiday Dispatch For {GIFT_RECEIVER_NAME}
        </p>

        <h1 className="font-editorial min-h-[4.5rem] text-3xl font-semibold tracking-wide text-[#F7E7CE] sm:min-h-[5.5rem] sm:text-5xl md:text-6xl">
          <span className="luxury-gold-text drop-shadow-[0_0_24px_rgba(230,194,122,0.28)]">
            {HEADING_TEXT.slice(0, typedLength)}
          </span>
          {!reducedMotion && !typingComplete && (
            <span
              aria-hidden="true"
              className="ml-1 inline-block h-[0.85em] w-[2px] translate-y-1 bg-[#E6C27A]"
            />
          )}
        </h1>
      </div>

      {/* Mysterious Glowing CTA */}
      <motion.div
        initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 18 }}
        animate={typingComplete ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        className="mt-8"
      >
        <button
          type="button"
          onClick={handleEnterClick}
          disabled={!typingComplete || isEntering}
          className="group relative inline-flex min-h-[52px] cursor-pointer items-center justify-center overflow-hidden rounded-full border border-[#E6C27A]/60 bg-gradient-to-r from-[#5E101D] via-[#7A1624] to-[#5E101D] px-8 py-3.5 text-sm font-semibold tracking-[0.12em] text-[#FFF4D8] shadow-[0_0_36px_rgba(230,194,122,0.3)] transition-all duration-300 hover:scale-[1.03] hover:border-[#FFF2CC] hover:shadow-[0_0_52px_rgba(230,194,122,0.52)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E6C27A] disabled:pointer-events-none whitespace-nowrap shrink-0 sm:px-10 sm:text-base"
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-[#FFF4D8]/25 to-transparent transition-transform duration-700 group-hover:translate-x-full"
          />
          <span className="relative">ENTER THE CHRISTMAS MAGIC ✨</span>
        </button>

        {(onJumpToSwap || onJumpToEggHunt) && (
          <div className="mt-5 flex flex-wrap items-center justify-center gap-4 text-xs tracking-wider text-[#C7D3CC]">
            {onJumpToSwap && (
              <button
                type="button"
                onClick={onJumpToSwap}
                className="cursor-pointer underline-offset-4 transition-colors hover:text-[#E6C27A] hover:underline focus-visible:outline-2 focus-visible:outline-[#E6C27A] whitespace-nowrap shrink-0"
              >
                Dice &amp; Left-Right Swap
              </button>
            )}
            {onJumpToSwap && onJumpToEggHunt && (
              <span aria-hidden="true" className="text-[#E6C27A]/40">
                ·
              </span>
            )}
            {onJumpToEggHunt && (
              <button
                type="button"
                onClick={onJumpToEggHunt}
                className="cursor-pointer underline-offset-4 transition-colors hover:text-[#E6C27A] hover:underline focus-visible:outline-2 focus-visible:outline-[#E6C27A] whitespace-nowrap shrink-0"
              >
                Egg Hunt &amp; Origins
              </button>
            )}
          </div>
        )}
      </motion.div>
    </section>
  );
}
