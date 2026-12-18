import { motion } from 'framer-motion';
import { RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { GIFT_RECEIVER_NAME } from '../data/quotes';
import { ChristmasTree } from './ChristmasTree';

interface CelebrationFinaleProps {
  musicPlaying: boolean;
  onToggleMusic: () => void;
  onReplay: () => void;
  onOpenChallenge?: () => void;
  reducedMotion?: boolean;
}

const TWINKLE_STARS = [
  { top: '12%', left: '10%', size: 14, delay: 0.1 },
  { top: '18%', left: '24%', size: 10, delay: 0.6 },
  { top: '10%', left: '78%', size: 15, delay: 0.3 },
  { top: '22%', left: '88%', size: 11, delay: 0.9 },
  { top: '36%', left: '14%', size: 12, delay: 1.2 },
  { top: '42%', left: '84%', size: 13, delay: 0.4 },
  { top: '65%', left: '12%', size: 10, delay: 0.8 },
  { top: '68%', left: '89%', size: 12, delay: 0.2 },
];

export function CelebrationFinale({
  musicPlaying,
  onToggleMusic,
  onReplay,
  onOpenChallenge,
  reducedMotion = false,
}: CelebrationFinaleProps) {
  return (
    <section className="relative z-30 flex min-h-screen w-full flex-col items-center justify-center px-6 pt-24 pb-16 text-center">
      {/* Animated Night Sky Stars */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-10">
        {TWINKLE_STARS.map((star, idx) => (
          <svg
            key={idx}
            width={star.size}
            height={star.size}
            viewBox="0 0 24 24"
            style={{ top: star.top, left: star.left, animationDelay: `${star.delay}s` }}
            className={`absolute text-[#FFF2CC] ${reducedMotion ? 'opacity-80' : 'animate-twinkle'}`}
          >
            <path
              fill="currentColor"
              d="M12 0 L14.8 9.2 L24 12 L14.8 14.8 L12 24 L9.2 14.8 L0 12 L9.2 9.2 Z"
            />
          </svg>
        ))}
      </div>

      {/* Grand Glowing Christmas Tree with Orbiting Golden Halo */}
      <motion.div
        initial={reducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.88, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
        className="relative mb-5 flex h-64 w-52 items-center justify-center sm:h-76 sm:w-64"
      >
        {!reducedMotion && (
          <motion.div
            aria-hidden="true"
            animate={{ rotate: 360 }}
            transition={{ duration: 28, repeat: Infinity, ease: 'linear' }}
            className="pointer-events-none absolute h-60 w-60 rounded-full border border-dashed border-[#E6C27A]/25 sm:h-72 sm:w-72"
          />
        )}
        <ChristmasTree variant="grand" reducedMotion={reducedMotion} className="h-full w-full" />
      </motion.div>

      {/* Finale Typography */}
      <motion.div
        initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        className="mx-auto max-w-2xl"
      >
        <p className="mb-3 text-xs tracking-[0.28em] text-[#E6C27A]/85 uppercase">
          With Warmest Holiday Wishes
        </p>

        <h1 className="font-editorial text-4xl font-bold tracking-wide sm:text-6xl">
          <motion.span
            initial={reducedMotion ? { opacity: 1 } : { opacity: 0, letterSpacing: '0.18em' }}
            animate={{ opacity: 1, letterSpacing: '0.04em' }}
            transition={{ delay: 0.25, duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
            className="luxury-gold-text inline-block drop-shadow-[0_0_32px_rgba(230,194,122,0.38)]"
          >
            MERRY CHRISTMAS!
          </motion.span>{' '}
          <motion.span
            aria-hidden="true"
            animate={reducedMotion ? undefined : { scale: [1, 1.12, 1], rotate: [0, 6, -4, 0] }}
            transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
            className="inline-block"
          >
            🎄
          </motion.span>
        </h1>

        <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-[#F7E7CE]/90 sm:text-lg">
          May your days be filled with happiness, cherished 10th-class memories, and a year ahead overflowing with success and wonderful surprises.
        </p>

        <div className="mx-auto mt-6 inline-block rounded-xl border border-[#E6C27A]/35 bg-[#091610]/85 px-6 py-3.5">
          <p className="text-[11px] tracking-[0.24em] text-[#E6C27A]/85 uppercase">
            Honored 10th Schoolmate · From Your Secret Santa
          </p>
          <p className="font-editorial luxury-gold-text mt-1 text-2xl font-semibold tracking-wide sm:text-3xl">
            {GIFT_RECEIVER_NAME}
          </p>
          <p className="mt-2 text-xs italic text-[#C7D3CC]">
            Final Dare: <span className="font-semibold text-[#FFF4D8]">“Find me if you can!”</span> — Good luck guessing which 10th schoolmate is smiling right now.
          </p>
        </div>
      </motion.div>

      {/* Finale Controls */}
      <motion.div
        initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4, duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        className="mt-9 flex flex-wrap items-center justify-center gap-4"
      >
        <button
          type="button"
          onClick={onToggleMusic}
          className="inline-flex min-h-[46px] cursor-pointer items-center gap-2.5 rounded-full border border-[#E6C27A]/40 bg-[#0A1711]/85 px-6 py-2.5 text-sm font-medium text-[#F7E7CE] transition-colors hover:border-[#E6C27A] hover:bg-[#122B20] focus-visible:outline-2 focus-visible:outline-[#E6C27A] whitespace-nowrap shrink-0"
        >
          {musicPlaying ? (
            <>
              <Volume2 className="h-4 w-4 text-[#E6C27A]" aria-hidden="true" />
              <span>Festive Music: On</span>
            </>
          ) : (
            <>
              <VolumeX className="h-4 w-4 text-[#A8B5AD]" aria-hidden="true" />
              <span>Festive Music: Off</span>
            </>
          )}
        </button>

        {onOpenChallenge && (
          <button
            type="button"
            onClick={onOpenChallenge}
            className="inline-flex min-h-[46px] cursor-pointer items-center gap-2 rounded-full border border-[#E6C27A]/45 bg-[#0D1E16]/90 px-6 py-2.5 text-sm font-medium text-[#E6C27A] transition-colors hover:border-[#E6C27A] hover:text-[#FFF4D8] focus-visible:outline-2 focus-visible:outline-[#E6C27A] whitespace-nowrap shrink-0"
          >
            <span>Find Me If You Can! 🕵️</span>
          </button>
        )}

        <button
          type="button"
          onClick={onReplay}
          className="inline-flex min-h-[46px] cursor-pointer items-center gap-2.5 rounded-full border border-[#E6C27A]/70 bg-gradient-to-r from-[#5E101D] via-[#7A1624] to-[#5E101D] px-8 py-2.5 text-sm font-semibold tracking-wider text-[#FFF4D8] shadow-[0_0_32px_rgba(230,194,122,0.3)] transition-all hover:scale-[1.03] hover:border-[#FFF2CC] hover:shadow-[0_0_48px_rgba(230,194,122,0.5)] focus-visible:outline-2 focus-visible:outline-[#E6C27A] whitespace-nowrap shrink-0"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          <span>REPLAY THE MAGIC</span>
        </button>
      </motion.div>
    </section>
  );
}
