import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Eye, Laugh, Lock, Send, Sparkles, X } from 'lucide-react';
import { FIND_ME_CHALLENGE, GIFT_RECEIVER_NAME, MYSTERY_CLUES } from '../data/quotes';
import { festiveAudio } from '../utils/festiveAudio';

interface MysteryClueModalProps {
  open: boolean;
  onClose: () => void;
  reducedMotion?: boolean;
}

export function MysteryClueModal({ open, onClose, reducedMotion = false }: MysteryClueModalProps) {
  const [revealedCount, setRevealedCount] = useState(1);
  const [guessInput, setGuessInput] = useState('');
  const [guessCount, setGuessCount] = useState(0);
  const [roastReply, setRoastReply] = useState<string | null>(null);
  const [lastSuspect, setLastSuspect] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setRevealedCount(1);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);

    const t1 = window.setTimeout(() => setRevealedCount(2), reducedMotion ? 0 : 750);
    const t2 = window.setTimeout(() => setRevealedCount(3), reducedMotion ? 0 : 1550);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [open, onClose, reducedMotion]);

  const submitGuess = (rawSuspect: string) => {
    const suspect = rawSuspect.trim();
    if (!suspect) return;
    const nextIdx = guessCount;
    setGuessCount((c) => c + 1);
    setLastSuspect(suspect);
    setRoastReply(FIND_ME_CHALLENGE.roasts[nextIdx % FIND_ME_CHALLENGE.roasts.length]);
    setGuessInput('');
    festiveAudio.playDecoyMiss();
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="mystery-clue-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/75 p-4"
        >
          <motion.div
            initial={reducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.92, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.95, y: 12 }}
            transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="luxury-surface relative my-auto w-full max-w-xl rounded-2xl border border-[#E6C27A]/40 p-6 sm:p-8"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close mystery clues"
              className="absolute top-4 right-4 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[#E6C27A]/20 text-[#E6C27A]/80 transition-colors hover:border-[#E6C27A]/60 hover:text-[#FFF4D8] focus-visible:outline-2 focus-visible:outline-[#E6C27A]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>

            <div className="mb-4 flex items-center gap-3.5">
              <div className="h-11 w-11 shrink-0 overflow-hidden rounded-full border border-[#E6C27A]/60 bg-[#0A1711] shadow-[0_0_18px_rgba(230,194,122,0.28)]">
                <img
                  src="/src/assets/images/gold_wax_seal_emblem_1797412509345.jpg"
                  alt="Golden snowflake wax seal"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover scale-110"
                />
              </div>
              <div>
                <div className="flex items-center gap-2 text-xs tracking-[0.22em] text-[#E6C27A] uppercase">
                  <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>Classified Holiday File</span>
                </div>
                <p className="mt-0.5 text-xs text-[#C7D3CC]">
                  Gift Receiver: <span className="font-semibold text-[#FFF4D8]">{GIFT_RECEIVER_NAME}</span>
                </p>
              </div>
            </div>

            <h2
              id="mystery-clue-title"
              className="font-editorial luxury-gold-text text-2xl font-semibold sm:text-3xl"
            >
              {MYSTERY_CLUES.lead}
            </h2>

            <motion.p
              initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.5 }}
              className="mt-2.5 text-sm leading-relaxed text-[#F7E7CE]/95 sm:text-base"
            >
              {MYSTERY_CLUES.body}
            </motion.p>

            <div className="mt-4 space-y-2.5 border-t border-[#E6C27A]/15 pt-4">
              {MYSTERY_CLUES.observations.map((obs, idx) => {
                const isShown = idx < revealedCount;
                return (
                  <motion.div
                    key={idx}
                    initial={reducedMotion ? { opacity: 1 } : { opacity: 0, x: -10 }}
                    animate={isShown ? { opacity: 1, x: 0 } : { opacity: 0.12, x: 0 }}
                    transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                    className="flex items-start gap-2.5 text-xs text-[#C7D3CC] sm:text-sm"
                  >
                    <Eye className="mt-0.5 h-4 w-4 shrink-0 text-[#E6C27A]" aria-hidden="true" />
                    <span>{obs}</span>
                  </motion.div>
                );
              })}
            </div>

            {/* Interactive Funny "Find Me If You Can" Challenge */}
            <div className="mt-5 rounded-xl border border-[#E6C27A]/35 bg-[#08130E]/90 p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-bold tracking-[0.16em] text-[#E6C27A] uppercase">
                  <Laugh className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{FIND_ME_CHALLENGE.heading}</span>
                </div>
                {guessCount > 0 && (
                  <span className="text-[11px] font-medium tabular-nums text-[#E5989B]">
                    Missed Guesses: {guessCount} · Santa Still Undefeated
                  </span>
                )}
              </div>

              <p className="mt-2 text-xs leading-relaxed text-[#C7D3CC]">
                {FIND_ME_CHALLENGE.taunt}
              </p>

              {/* Quick Funny Suspect Theories */}
              <div className="mt-3 flex flex-wrap gap-1.5">
                {FIND_ME_CHALLENGE.suspects.map((suspect) => (
                  <button
                    key={suspect}
                    type="button"
                    onClick={() => submitGuess(suspect)}
                    className="cursor-pointer rounded-md border border-[#E6C27A]/25 bg-[#0E2118] px-2.5 py-1 text-[11px] text-[#F7E7CE] transition-colors hover:border-[#E6C27A] hover:bg-[#173526]"
                  >
                    {suspect}
                  </button>
                ))}
              </div>

              {/* Type-a-Colleague Name Guess Input */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  submitGuess(guessInput);
                }}
                className="mt-3 flex gap-2"
              >
                <input
                  type="text"
                  value={guessInput}
                  onChange={(e) => setGuessInput(e.target.value)}
                  maxLength={32}
                  placeholder="Type a 10th classmate's name & dare to guess..."
                  className="min-h-[38px] flex-1 rounded-lg border border-[#E6C27A]/30 bg-[#050C09] px-3 text-xs text-[#FFF4D8] placeholder:text-[#7E8C84] focus:border-[#E6C27A] focus:outline-none"
                />
                <button
                  type="submit"
                  className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-lg border border-[#E6C27A]/60 bg-[#5E101D] px-3.5 text-xs font-semibold text-[#FFF4D8] transition-colors hover:bg-[#7A1624] whitespace-nowrap shrink-0"
                >
                  <Send className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Guess</span>
                </button>
              </form>

              <AnimatePresence mode="wait">
                {roastReply && (
                  <motion.div
                    key={guessCount}
                    initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mt-3 rounded-lg border border-[#B94A5A]/45 bg-[#2A0E14]/90 px-3 py-2 text-xs text-[#FBE5E3]"
                  >
                    <span className="font-semibold text-[#E6C27A]">“{lastSuspect}”? </span>
                    <span>{roastReply}</span>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div className="mt-5 flex items-center justify-between gap-4 border-t border-[#E6C27A]/15 pt-4">
              <span className="inline-flex items-center gap-1.5 text-xs text-[#A8B5AD]">
                <Sparkles className="h-3.5 w-3.5 text-[#E6C27A]" aria-hidden="true" />
                <span>Sender Identity: Sealed</span>
              </span>
              <button
                type="button"
                onClick={onClose}
                className="inline-flex min-h-[40px] cursor-pointer items-center justify-center rounded-lg border border-[#E6C27A]/50 bg-[#5E101D] px-5 py-2 text-sm font-medium text-[#FFF4D8] transition-colors hover:bg-[#7A1624] focus-visible:outline-2 focus-visible:outline-[#E6C27A] whitespace-nowrap shrink-0"
              >
                Accept the Challenge
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
