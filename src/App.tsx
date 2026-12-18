import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Volume2, VolumeX } from 'lucide-react';
import { AppStage, GIFT_RECEIVER_NAME, SECRET_SANTA_QUOTES } from './data/quotes';
import { festiveAudio } from './utils/festiveAudio';
import { ParticleCanvas } from './components/ParticleCanvas';
import { ChristmasLights } from './components/ChristmasLights';
import { AmbientDecor } from './components/AmbientDecor';
import { GiftAnimPhase, GiftBox3D } from './components/GiftBox3D';
import { IntroScreen } from './components/IntroScreen';
import { QuoteRevealCard } from './components/QuoteRevealCard';
import { MysteryClueModal } from './components/MysteryClueModal';
import { CelebrationFinale } from './components/CelebrationFinale';
import { GiftSwapGame } from './components/GiftSwapGame';
import { EggHuntExperience } from './components/EggHuntExperience';

export default function App() {
  const [stage, setStage] = useState<AppStage>('intro');
  const [giftPhase, setGiftPhase] = useState<GiftAnimPhase>('idle');
  const [screenDimmed, setScreenDimmed] = useState(false);
  const [goldenFlash, setGoldenFlash] = useState(false);
  const [quoteIndex, setQuoteIndex] = useState(0);
  const [clueOpen, setClueOpen] = useState(false);
  const [musicPlaying, setMusicPlaying] = useState(false);
  const [burstKey, setBurstKey] = useState(0);
  const [zoomBurstKey, setZoomBurstKey] = useState(0);
  const [confettiActive, setConfettiActive] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  const clearScheduledTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  useEffect(() => {
    return () => {
      clearScheduledTimers();
      festiveAudio.stopAmbience();
    };
  }, [clearScheduledTimers]);

  const schedule = (fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
  };

  const handleToggleMusic = () => {
    const next = festiveAudio.toggleAmbience();
    setMusicPlaying(next);
  };

  const handleEnterMagic = () => {
    setZoomBurstKey((k) => k + 1);
    festiveAudio.playSparkleChime();
    if (!musicPlaying) {
      festiveAudio.startAmbience();
      setMusicPlaying(true);
    }
    setStage('mystery');
  };

  const handleOpenGift = () => {
    if (stage !== 'mystery' || giftPhase !== 'idle') return;
    clearScheduledTimers();
    setStage('opening');

    // Step 1: Screen slightly darkens
    setScreenDimmed(true);

    // Step 2: Gift box shakes with anticipation
    setGiftPhase('shaking');
    festiveAudio.playBoxShake();

    if (reducedMotion) {
      setGiftPhase('opened');
      setBurstKey((k) => k + 1);
      setConfettiActive(true);
      setScreenDimmed(false);
      festiveAudio.playGiftBurst();
      schedule(() => {
        setStage('quotes');
      }, 650);
      return;
    }

    // Step 3: Ribbon unties itself
    schedule(() => {
      setGiftPhase('untying');
      festiveAudio.playRibbonUntie();
    }, 850);

    // Step 4 & 5: Lid opens with 3D animation + bright golden light bursts from inside
    schedule(() => {
      setGiftPhase('opening');
      setGoldenFlash(true);
      festiveAudio.playGiftBurst();
    }, 1750);

    // Step 6 & 7: Hundreds of colorful particles explode outward + confetti & snowflakes
    schedule(() => {
      setBurstKey((k) => k + 1);
      setConfettiActive(true);
      setGiftPhase('opened');
    }, 2050);

    schedule(() => {
      setGoldenFlash(false);
      setScreenDimmed(false);
    }, 2650);

    // Step 8: Reveal the secret messages with cinematic card entrance
    schedule(() => {
      setQuoteIndex(0);
      setStage('quotes');
    }, 3000);
  };

  const handlePrevQuote = () => {
    if (quoteIndex <= 0) return;
    festiveAudio.playCardTransition();
    setQuoteIndex((i) => i - 1);
  };

  const handleNextQuote = () => {
    if (quoteIndex >= SECRET_SANTA_QUOTES.length - 1) return;
    festiveAudio.playCardTransition();
    setQuoteIndex((i) => i + 1);
  };

  const handleSelectQuote = (idx: number) => {
    if (idx === quoteIndex) return;
    festiveAudio.playCardTransition();
    setQuoteIndex(idx);
  };

  const handleOpenClue = () => {
    festiveAudio.playClueReveal();
    setClueOpen(true);
  };

  const handleFinishToFinale = () => {
    festiveAudio.playGiftBurst();
    setBurstKey((k) => k + 1);
    setConfettiActive(true);
    setStage('finale');
  };

  const handleReturnToMystery = () => {
    clearScheduledTimers();
    setClueOpen(false);
    setGoldenFlash(false);
    setScreenDimmed(false);
    setConfettiActive(false);
    setGiftPhase('idle');
    setStage('mystery');
  };

  const handleSwitchMode = (target: 'swap' | 'egghunt') => {
    clearScheduledTimers();
    setClueOpen(false);
    setGoldenFlash(false);
    setScreenDimmed(false);
    setConfettiActive(false);
    setStage(target);
  };

  const handleReplay = () => {
    clearScheduledTimers();
    setClueOpen(false);
    setGoldenFlash(false);
    setScreenDimmed(false);
    setConfettiActive(false);
    setGiftPhase('idle');
    setQuoteIndex(0);
    setStage('intro');
  };

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-[#050907] text-[#F7E7CE]">
      {/* Luxury Atelier Holiday Photography Backdrop + Measured Contrast Scrim */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <img
          src="/src/assets/images/luxury_christmas_atelier_bg_1797412508578.jpg"
          alt=""
          referrerPolicy="no-referrer"
          className={`h-full w-full object-cover transition-transform duration-[2200ms] ease-out ${
            stage === 'opening' ? 'scale-110 opacity-30' : stage === 'intro' ? 'scale-105 opacity-28' : 'scale-100 opacity-24'
          }`}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 85% 65% at 50% 42%, rgba(8, 20, 15, 0.58) 0%, rgba(5, 9, 7, 0.88) 60%, #050907 100%)',
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 82% 85%, rgba(122, 22, 36, 0.24) 0%, transparent 45%), radial-gradient(circle at 18% 82%, rgba(230, 194, 122, 0.08) 0%, transparent 45%)',
          }}
        />
      </div>

      {/* Cinema Letterbox Bars during Gift Unboxing */}
      <div
        aria-hidden="true"
        className={`pointer-events-none fixed inset-x-0 top-0 z-[45] h-10 bg-black transition-transform duration-700 ease-out sm:h-12 ${
          stage === 'opening' && !reducedMotion ? 'translate-y-0' : '-translate-y-full'
        }`}
      />
      <div
        aria-hidden="true"
        className={`pointer-events-none fixed inset-x-0 bottom-0 z-[45] h-10 bg-black transition-transform duration-700 ease-out sm:h-12 ${
          stage === 'opening' && !reducedMotion ? 'translate-y-0' : 'translate-y-full'
        }`}
      />

      {/* Anticipation Darkening Vignette during Gift Opening */}
      <div
        aria-hidden="true"
        className={`pointer-events-none fixed inset-0 z-[25] bg-black/65 transition-opacity duration-700 ${
          screenDimmed ? 'opacity-100' : 'opacity-0'
        }`}
      />

      {/* Golden Interior Light Flash */}
      <div
        aria-hidden="true"
        className={`pointer-events-none fixed inset-0 z-[25] transition-opacity duration-700 ${
          goldenFlash ? 'opacity-100' : 'opacity-0'
        }`}
        style={{
          background:
            'radial-gradient(circle at 50% 48%, rgba(255, 240, 190, 0.55) 0%, rgba(230, 194, 122, 0.2) 38%, transparent 72%)',
        }}
      />

      {/* Glowing Christmas Lights (winter stages, offset below header when visible) */}
      {stage !== 'egghunt' && (
        <ChristmasLights
          reducedMotion={reducedMotion}
          topOffsetClass={stage !== 'intro' && stage !== 'opening' ? 'top-14' : 'top-0'}
        />
      )}

      {/* Parallax Floating Gifts & Hanging Ornaments (Active on main experience) */}
      {(stage === 'mystery' || stage === 'opening' || stage === 'quotes') && (
        <AmbientDecor reducedMotion={reducedMotion} />
      )}

      {/* Unified Canvas Snow / Fireflies, Mouse Sparkles, Confetti Burst & Finale Fireworks */}
      <ParticleCanvas
        particleTheme={stage === 'egghunt' ? 'fireflies' : 'snow'}
        snowIntensity={stage === 'opening' || stage === 'quotes' || stage === 'finale' ? 'heavy' : 'normal'}
        mouseSparkles={stage !== 'intro'}
        confettiActive={confettiActive && (stage === 'opening' || stage === 'quotes' || stage === 'finale')}
        fireworksActive={stage === 'finale'}
        burstKey={burstKey}
        zoomBurstKey={zoomBurstKey}
        reducedMotion={reducedMotion}
      />

      {/* 3-Zone Top Bar Navigation (hidden during intro & cinema unboxing) */}
      {stage !== 'intro' && stage !== 'opening' && (
        <header className="fixed inset-x-0 top-0 z-40 border-b border-[#E6C27A]/15 bg-[#050A08]/85 px-4 py-3 sm:px-8">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 sm:gap-8">
            <button
              type="button"
              onClick={handleReturnToMystery}
              className="font-editorial inline-flex cursor-pointer items-center gap-2.5 text-lg font-semibold tracking-wide text-[#F7E7CE] transition-colors hover:text-[#E6C27A] whitespace-nowrap shrink-0 sm:text-xl"
            >
              <img
                src="/ch-sravani-favicon.svg"
                alt=""
                aria-hidden="true"
                referrerPolicy="no-referrer"
                className="h-7 w-7 rounded-md shadow-[0_0_12px_rgba(230,194,122,0.28)]"
              />
              <span>Holiday Atelier</span>
            </button>

            <nav className="flex items-center gap-4 text-xs font-medium text-[#C7D3CC] sm:gap-7 sm:text-sm">
              <button
                type="button"
                onClick={() => {
                  if (giftPhase === 'opened') {
                    setStage('quotes');
                  } else {
                    handleReturnToMystery();
                  }
                }}
                className={`cursor-pointer transition-colors hover:text-[#FFF4D8] whitespace-nowrap shrink-0 ${
                  stage === 'mystery' || stage === 'quotes' || stage === 'finale'
                    ? 'text-[#E6C27A] underline underline-offset-8'
                    : ''
                }`}
              >
                Gift Reveal
              </button>
              <button
                type="button"
                onClick={() => handleSwitchMode('swap')}
                className={`cursor-pointer transition-colors hover:text-[#FFF4D8] whitespace-nowrap shrink-0 ${
                  stage === 'swap' ? 'text-[#E6C27A] underline underline-offset-8' : ''
                }`}
              >
                Dice &amp; Swap
              </button>
              <button
                type="button"
                onClick={() => handleSwitchMode('egghunt')}
                className={`cursor-pointer transition-colors hover:text-[#FFF4D8] whitespace-nowrap shrink-0 ${
                  stage === 'egghunt' ? 'text-[#E6C27A] underline underline-offset-8' : ''
                }`}
              >
                Egg Hunt
              </button>
            </nav>

            <div className="shrink-0">
              <button
                type="button"
                onClick={handleToggleMusic}
                aria-label={musicPlaying ? 'Mute Christmas ambience' : 'Play Christmas ambience'}
                className="inline-flex min-h-[38px] cursor-pointer items-center gap-2 rounded-full border border-[#E6C27A]/35 bg-[#08130E]/90 px-3.5 py-1.5 text-xs font-medium tracking-wide text-[#F7E7CE] transition-colors hover:border-[#E6C27A] hover:bg-[#10251C] focus-visible:outline-2 focus-visible:outline-[#E6C27A] whitespace-nowrap shrink-0"
              >
                {musicPlaying ? (
                  <>
                    <Volume2 className="h-3.5 w-3.5 text-[#E6C27A]" aria-hidden="true" />
                    <span className="hidden sm:inline">Ambience On</span>
                  </>
                ) : (
                  <>
                    <VolumeX className="h-3.5 w-3.5 text-[#A8B5AD]" aria-hidden="true" />
                    <span className="hidden sm:inline">Ambience Off</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </header>
      )}

      {/* Stage Orchestration */}
      <main className="relative z-30 min-h-screen w-full">
        <AnimatePresence mode="wait">
          {stage === 'intro' && (
            <motion.div
              key="stage-intro"
              initial={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.45 }}
            >
              <IntroScreen
                onEnter={handleEnterMagic}
                onJumpToSwap={() => setStage('swap')}
                onJumpToEggHunt={() => setStage('egghunt')}
                reducedMotion={reducedMotion}
              />
            </motion.div>
          )}

          {(stage === 'mystery' || stage === 'opening') && (
            <motion.section
              key="stage-mystery"
              initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
              className="flex min-h-screen w-full flex-col items-center justify-center px-4 pt-20 pb-12 text-center"
            >
              <header className="mx-auto max-w-3xl">
                <p className="mb-2 text-xs tracking-[0.26em] text-[#E6C27A] uppercase">
                  Prepared For 10th Schoolmate {GIFT_RECEIVER_NAME}
                </p>
                <h1 className="font-editorial text-3xl font-semibold tracking-wide sm:text-5xl">
                  <span aria-hidden="true">🎅 </span>
                  <span className="luxury-gold-text">
                    WELCOME TO YOUR SECRET CHRISTMAS EXPERIENCE
                  </span>
                  <span aria-hidden="true"> 🎄</span>
                </h1>
                <p className="mt-3 text-base tracking-wide text-[#C7D3CC] sm:text-lg">
                  One mystery. One surprise. One Secret Santa.
                </p>
              </header>

              {/* Centerpiece Interactive 3D Gift Box */}
              <div className="my-2 w-full">
                <GiftBox3D
                  phase={giftPhase}
                  reducedMotion={reducedMotion}
                  onBoxClick={handleOpenGift}
                />
              </div>

              {/* Open Gift Trigger */}
              <div className="mt-2 min-h-[56px]">
                {stage === 'mystery' ? (
                  <button
                    type="button"
                    onClick={handleOpenGift}
                    className="group relative inline-flex min-h-[52px] cursor-pointer items-center justify-center overflow-hidden rounded-full border border-[#E6C27A]/70 bg-gradient-to-r from-[#5E101D] via-[#84182A] to-[#5E101D] px-8 py-3.5 text-sm font-semibold tracking-[0.12em] text-[#FFF4D8] shadow-[0_0_38px_rgba(230,194,122,0.3)] transition-all duration-300 hover:scale-[1.03] hover:border-[#FFF2CC] hover:shadow-[0_0_54px_rgba(230,194,122,0.55)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E6C27A] whitespace-nowrap shrink-0 sm:px-10 sm:text-base"
                  >
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-[#FFF4D8]/25 to-transparent transition-transform duration-700 group-hover:translate-x-full"
                    />
                    <span className="relative">OPEN YOUR SECRET GIFT 🎁</span>
                  </button>
                ) : (
                  <p className="font-editorial text-xl tracking-wide text-[#E6C27A] italic">
                    {giftPhase === 'shaking' && 'Hold your breath…'}
                    {giftPhase === 'untying' && 'Untying the golden ribbon…'}
                    {(giftPhase === 'opening' || giftPhase === 'opened') && 'Revealing your surprise…'}
                  </p>
                )}
              </div>
            </motion.section>
          )}

          {stage === 'quotes' && (
            <motion.section
              key="stage-quotes"
              initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -16 }}
              transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
              className="flex min-h-screen w-full flex-col items-center justify-center px-4 pt-20 pb-12"
            >
              <div className="mb-7 text-center">
                <p className="text-xs tracking-[0.26em] text-[#E6C27A]/85 uppercase">
                  For {GIFT_RECEIVER_NAME} · From Your 10th-Class Secret Santa
                </p>
                <h2 className="font-editorial mt-1 text-3xl font-semibold text-[#F7E7CE] sm:text-4xl">
                  Fifteen Messages Wrapped in Gold
                </h2>
              </div>

              <QuoteRevealCard
                currentIndex={quoteIndex}
                onPrev={handlePrevQuote}
                onNext={handleNextQuote}
                onSelectIndex={handleSelectQuote}
                onOpenClue={handleOpenClue}
                onFinish={handleFinishToFinale}
                reducedMotion={reducedMotion}
              />

              <button
                type="button"
                onClick={handleReturnToMystery}
                className="mt-4 cursor-pointer text-xs tracking-wider text-[#A8B5AD] underline-offset-4 transition-colors hover:text-[#E6C27A] hover:underline focus-visible:outline-2 focus-visible:outline-[#E6C27A]"
              >
                Re-wrap &amp; Open Gift Box Again
              </button>
            </motion.section>
          )}

          {stage === 'finale' && (
            <motion.div
              key="stage-finale"
              initial={reducedMotion ? { opacity: 1 } : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.8 }}
            >
              <CelebrationFinale
                musicPlaying={musicPlaying}
                onToggleMusic={handleToggleMusic}
                onReplay={handleReplay}
                onOpenChallenge={handleOpenClue}
                reducedMotion={reducedMotion}
              />
            </motion.div>
          )}

          {stage === 'swap' && (
            <motion.div
              key="stage-swap"
              initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5 }}
            >
              <GiftSwapGame
                onCelebrationBurst={() => setBurstKey((k) => k + 1)}
                reducedMotion={reducedMotion}
              />
            </motion.div>
          )}

          {stage === 'egghunt' && (
            <motion.div
              key="stage-egghunt"
              initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5 }}
            >
              <EggHuntExperience
                onCelebrationBurst={() => setBurstKey((k) => k + 1)}
                reducedMotion={reducedMotion}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Mystery Clue Modal */}
      <MysteryClueModal
        open={clueOpen}
        onClose={() => setClueOpen(false)}
        reducedMotion={reducedMotion}
      />
    </div>
  );
}
