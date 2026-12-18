import { useId, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Compass, Eye, EyeOff, HelpCircle, RotateCcw, Search, X } from 'lucide-react';
import {
  DECOY_SPOTS,
  GardenDecoy,
  HERITAGE_PILLARS,
  HIDDEN_EGGS,
  HiddenEgg,
  ORIGIN_ERAS,
} from '../data/partyGames';
import { festiveAudio } from '../utils/festiveAudio';

interface EggHuntExperienceProps {
  onCelebrationBurst?: () => void;
  reducedMotion?: boolean;
}

type HuntMode = 'free' | 'clue';
type VisibilityMode = 'camouflaged' | 'night';

type CandidateSpot =
  | { kind: 'egg'; id: string; spot: string; xPercent: number; yPercent: number; data: HiddenEgg }
  | { kind: 'decoy'; id: string; spot: string; xPercent: number; yPercent: number; data: GardenDecoy };

function EggBadgeSvg({
  shellColor,
  accentColor,
  size = 'md',
}: {
  shellColor: string;
  accentColor: string;
  size?: 'sm' | 'md';
}) {
  const gradId = useId();
  const dims = size === 'sm' ? { w: 22, h: 28 } : { w: 34, h: 42 };
  return (
    <svg width={dims.w} height={dims.h} viewBox="0 0 34 42" fill="none" aria-hidden="true">
      <defs>
        <radialGradient id={gradId} cx="35%" cy="28%" r="70%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.65" />
          <stop offset="45%" stopColor={shellColor} stopOpacity="1" />
          <stop offset="100%" stopColor="#09120D" stopOpacity="0.85" />
        </radialGradient>
      </defs>
      <path
        d="M17 2 C25 2, 31 15, 31 25 C31 34.5, 25 40, 17 40 C9 40, 3 34.5, 3 25 C3 15, 9 2, 17 2 Z"
        fill={`url(#${gradId})`}
        stroke={accentColor}
        strokeWidth="1.4"
      />
      <path
        d="M5 22 Q11 18 17 22 Q23 26 29 22"
        stroke={accentColor}
        strokeWidth="1.3"
        strokeOpacity="0.85"
        fill="none"
      />
      <circle cx="17" cy="14" r="2" fill={accentColor} fillOpacity="0.9" />
    </svg>
  );
}

function getCompassHint(
  fromX: number,
  fromY: number,
  toX: number,
  toY: number,
): string {
  const dx = toX - fromX;
  const dy = toY - fromY;
  const dist = Math.hypot(dx, dy);

  const heat =
    dist < 14 ? 'Scorching Hot' : dist < 26 ? 'Warm' : dist < 44 ? 'Cool' : 'Freezing Cold';

  const ns = Math.abs(dy) < 5 ? '' : dy < 0 ? 'North' : 'South';
  const ew = Math.abs(dx) < 5 ? '' : dx > 0 ? 'East' : 'West';
  const dir = ns && ew ? `${ns}-${ew}` : ns || ew || 'Right nearby';

  return `${heat} — search ${dir}`;
}

export function EggHuntExperience({
  onCelebrationBurst,
  reducedMotion = false,
}: EggHuntExperienceProps) {
  const [huntMode, setHuntMode] = useState<HuntMode>('clue');
  const [visibilityMode, setVisibilityMode] = useState<VisibilityMode>('camouflaged');
  const [foundIds, setFoundIds] = useState<string[]>([]);
  const [checkedDecoys, setCheckedDecoys] = useState<string[]>([]);
  const [attempts, setAttempts] = useState(0);
  const [hintsLeft, setHintsLeft] = useState(3);
  const [spyglassHint, setSpyglassHint] = useState<string | null>(null);
  const [lastFound, setLastFound] = useState<HiddenEgg | null>(null);
  const [feedbackBanner, setFeedbackBanner] = useState<{
    tone: 'clue' | 'decoy' | 'miss' | 'found';
    title: string;
    detail: string;
  } | null>(null);
  const [pointerPct, setPointerPct] = useState<{ x: number; y: number } | null>(null);
  const [activeEraId, setActiveEraId] = useState<string>(ORIGIN_ERAS[0].id);

  const gardenRef = useRef<HTMLDivElement | null>(null);

  const candidateSpots = useMemo<CandidateSpot[]>(() => {
    const merged: CandidateSpot[] = [
      ...HIDDEN_EGGS.map((egg) => ({
        kind: 'egg' as const,
        id: egg.id,
        spot: egg.spot,
        xPercent: egg.xPercent,
        yPercent: egg.yPercent,
        data: egg,
      })),
      ...DECOY_SPOTS.map((decoy) => ({
        kind: 'decoy' as const,
        id: decoy.id,
        spot: decoy.spot,
        xPercent: decoy.xPercent,
        yPercent: decoy.yPercent,
        data: decoy,
      })),
    ];
    return merged.sort((a, b) => a.xPercent - b.xPercent || a.yPercent - b.yPercent);
  }, []);

  const unfoundEggs = useMemo(
    () => HIDDEN_EGGS.filter((egg) => !foundIds.includes(egg.id)),
    [foundIds],
  );

  const nextClueEgg = unfoundEggs[0] ?? null;
  const freeFieldClues = useMemo(() => unfoundEggs.slice(0, 3), [unfoundEggs]);
  const allFound = foundIds.length === HIDDEN_EGGS.length;

  const accuracyPct = useMemo(() => {
    if (attempts === 0) return 100;
    return Math.min(100, Math.round((foundIds.length / attempts) * 100));
  }, [attempts, foundIds.length]);

  const detectiveRank =
    accuracyPct >= 85
      ? 'Master Botanist'
      : accuracyPct >= 60
        ? 'Sharp Sleuth'
        : 'Persistent Explorer';

  const typeCounts = useMemo(() => {
    const foundSet = new Set(foundIds);
    const items = HIDDEN_EGGS.filter((e) => foundSet.has(e.id));
    return {
      hardBoiled: items.filter((e) => e.type === 'hard-boiled').length,
      foilChocolate: items.filter((e) => e.type === 'foil-chocolate').length,
      fillablePlastic: items.filter((e) => e.type === 'fillable-plastic').length,
    };
  }, [foundIds]);

  const activeEra = useMemo(
    () => ORIGIN_ERAS.find((e) => e.id === activeEraId) ?? ORIGIN_ERAS[0],
    [activeEraId],
  );

  const findNearestTargetEgg = (xPct: number, yPct: number): HiddenEgg | null => {
    if (huntMode === 'clue' && nextClueEgg) return nextClueEgg;
    if (unfoundEggs.length === 0) return null;
    return unfoundEggs.reduce((best, curr) => {
      const dBest = Math.hypot(best.xPercent - xPct, best.yPercent - yPct);
      const dCurr = Math.hypot(curr.xPercent - xPct, curr.yPercent - yPct);
      return dCurr < dBest ? curr : best;
    });
  };

  const inspectCandidate = (candidate: CandidateSpot) => {
    if (allFound) return;

    if (candidate.kind === 'decoy') {
      if (checkedDecoys.includes(candidate.id)) return;
      setAttempts((a) => a + 1);
      setCheckedDecoys((prev) => [...prev, candidate.id]);
      festiveAudio.playDecoyMiss();
      const nearest = findNearestTargetEgg(candidate.xPercent, candidate.yPercent);
      const compass = nearest
        ? getCompassHint(candidate.xPercent, candidate.yPercent, nearest.xPercent, nearest.yPercent)
        : '';
      setFeedbackBanner({
        tone: 'decoy',
        title: `Decoy Checked: ${candidate.spot}`,
        detail: `${candidate.data.emptyNote}${compass ? ` (${compass})` : ''}`,
      });
      return;
    }

    // Real Egg Spot
    const egg = candidate.data;
    if (foundIds.includes(egg.id)) return;
    setAttempts((a) => a + 1);

    if (huntMode === 'clue' && nextClueEgg && egg.id !== nextClueEgg.id) {
      festiveAudio.playDecoyMiss();
      const compass = getCompassHint(
        egg.xPercent,
        egg.yPercent,
        nextClueEgg.xPercent,
        nextClueEgg.yPercent,
      );
      setFeedbackBanner({
        tone: 'clue',
        title: `Wrong Sequence: ${egg.spot}`,
        detail: `There is foliage movement here, yet the active riddle points elsewhere! Compass: ${compass}.`,
      });
      return;
    }

    const updated = [...foundIds, egg.id];
    setFoundIds(updated);
    setLastFound(egg);
    setSpyglassHint(null);
    setFeedbackBanner({
      tone: 'found',
      title: `Discovered: ${egg.title}`,
      detail: `${egg.typeLabel} · ${egg.spot}`,
    });

    const isFinal = updated.length === HIDDEN_EGGS.length;
    festiveAudio.playEggFound(isFinal);
    if (isFinal) {
      onCelebrationBurst?.();
    }
  };

  const handleGardenCanvasClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (allFound || !gardenRef.current) return;
    const rect = gardenRef.current.getBoundingClientRect();
    const xPct = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 100;
    const yPct = ((e.clientY - rect.top) / Math.max(1, rect.height)) * 100;

    // Check if click falls within radius of any uninspected candidate
    const hit = candidateSpots.find((c) => {
      if (c.kind === 'egg' && foundIds.includes(c.id)) return false;
      if (c.kind === 'decoy' && checkedDecoys.includes(c.id)) return false;
      return Math.hypot(c.xPercent - xPct, c.yPercent - yPct) <= 5.2;
    });

    if (hit) {
      inspectCandidate(hit);
      return;
    }

    setAttempts((a) => a + 1);
    festiveAudio.playDecoyMiss();
    const nearest = findNearestTargetEgg(xPct, yPct);
    const compass = nearest ? getCompassHint(xPct, yPct, nearest.xPercent, nearest.yPercent) : '';
    setFeedbackBanner({
      tone: 'miss',
      title: 'Empty Foliage Swept',
      detail: compass
        ? `Nothing concealed at this spot. Lantern Compass: ${compass}.`
        : 'Nothing hidden in this patch of twilight grass.',
    });
  };

  const handleUseSpyglass = () => {
    if (hintsLeft <= 0 || allFound) return;
    const target = huntMode === 'clue' ? nextClueEgg : unfoundEggs[0];
    if (!target) return;
    setHintsLeft((h) => h - 1);
    festiveAudio.playHintPulse();
    const vertical = target.yPercent < 42 ? 'Upper' : target.yPercent > 66 ? 'Lower' : 'Middle';
    const horizontal = target.xPercent < 38 ? 'Western (Left)' : target.xPercent > 64 ? 'Eastern (Right)' : 'Central';
    setSpyglassHint(
      `Spyglass Bearing for "${target.title}": Look in the ${vertical} ${horizontal} zone (~${Math.round(target.xPercent)}% across, ${Math.round(target.yPercent)}% down).`,
    );
  };

  const handleResetHunt = () => {
    setFoundIds([]);
    setCheckedDecoys([]);
    setAttempts(0);
    setHintsLeft(3);
    setSpyglassHint(null);
    setLastFound(null);
    setFeedbackBanner(null);
  };

  return (
    <section className="relative z-30 mx-auto w-full max-w-6xl px-4 pt-24 pb-20">
      {/* Header */}
      <header className="mx-auto max-w-3xl text-center">
        <p className="text-xs tracking-[0.26em] text-[#E6C27A]/85 uppercase">
          Deduction Hunt &amp; Spring Heritage
        </p>
        <h1 className="font-editorial mt-2 text-3xl font-semibold sm:text-5xl">
          <span className="luxury-gold-text">The Twilight Garden Egg Hunt</span>
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[#C7D3CC] sm:text-base">
          12 real eggs and 10 clever decoys lie camouflaged across the twilight grounds. Read each logic riddle carefully, separate true hiding spots from false leads, and fill your basket.
        </p>
      </header>

      {/* Hunt Controls & Detective Telemetry */}
      <div className="luxury-surface mt-8 rounded-2xl border border-[#E6C27A]/30 p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E6C27A]/15 pb-4">
          {/* Interactive Hunt Mode + Visibility Switch */}
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="flex items-center gap-1 rounded-lg border border-[#E6C27A]/20 bg-[#07110D] p-1">
              <button
                type="button"
                onClick={() => {
                  setHuntMode('clue');
                  setFeedbackBanner(null);
                  setSpyglassHint(null);
                }}
                className={`inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  huntMode === 'clue'
                    ? 'border border-[#E6C27A]/40 bg-[#5E101D] text-[#FFF4D8]'
                    : 'text-[#A8B5AD] hover:text-[#F7E7CE]'
                }`}
              >
                <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Riddle Trail</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setHuntMode('free');
                  setFeedbackBanner(null);
                  setSpyglassHint(null);
                }}
                className={`inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  huntMode === 'free'
                    ? 'border border-[#E6C27A]/40 bg-[#5E101D] text-[#FFF4D8]'
                    : 'text-[#A8B5AD] hover:text-[#F7E7CE]'
                }`}
              >
                <Search className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Free Deduction</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() =>
                setVisibilityMode((v) => (v === 'camouflaged' ? 'night' : 'camouflaged'))
              }
              className={`inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                visibilityMode === 'night'
                  ? 'border-[#E6C27A] bg-[#163626] text-[#FFF4D8]'
                  : 'border-[#E6C27A]/25 bg-[#08130E] text-[#C7D3CC] hover:border-[#E6C27A]/60'
              }`}
            >
              {visibilityMode === 'night' ? (
                <>
                  <EyeOff className="h-3.5 w-3.5 text-[#E6C27A]" aria-hidden="true" />
                  <span>Master Darkness: On</span>
                </>
              ) : (
                <>
                  <Eye className="h-3.5 w-3.5 text-[#E6C27A]" aria-hidden="true" />
                  <span>22 Camouflaged Nooks</span>
                </>
              )}
            </button>
          </div>

          {/* Detective Progress Stats */}
          <div className="flex flex-wrap items-center gap-2.5 text-xs text-[#C7D3CC]">
            <span className="font-semibold tabular-nums text-[#FFF4D8]">
              Eggs: {foundIds.length}/{HIDDEN_EGGS.length}
            </span>
            <span aria-hidden="true" className="text-[#E6C27A]/40">·</span>
            <span className="tabular-nums text-[#D9A7A0]">
              Decoys: {checkedDecoys.length}/{DECOY_SPOTS.length}
            </span>
            <span aria-hidden="true" className="text-[#E6C27A]/40">·</span>
            <span className="tabular-nums">Accuracy: {accuracyPct}%</span>

            <button
              type="button"
              onClick={handleUseSpyglass}
              disabled={hintsLeft <= 0 || allFound}
              className="inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-lg border border-[#E6C27A]/35 bg-[#10261B] px-3 py-1 text-xs text-[#FFF4D8] transition-colors hover:border-[#E6C27A] disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap shrink-0"
            >
              <HelpCircle className="h-3.5 w-3.5 text-[#E6C27A]" aria-hidden="true" />
              <span className="tabular-nums">Spyglass ({hintsLeft})</span>
            </button>

            <button
              type="button"
              onClick={handleResetHunt}
              className="inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-lg border border-[#E6C27A]/30 bg-[#08130E] px-3 py-1 text-xs text-[#E6C27A] hover:border-[#E6C27A] whitespace-nowrap shrink-0"
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
              <span>Reset</span>
            </button>
          </div>
        </div>

        {/* Active Deduction Clue Board */}
        {!allFound && (
          <div className="mt-4 space-y-2.5">
            {huntMode === 'clue' && nextClueEgg ? (
              <div className="rounded-xl border border-[#E6C27A]/35 bg-[#091811]/95 px-4 py-3 text-sm">
                <p className="text-xs font-semibold tracking-wider text-[#E6C27A] uppercase">
                  Logic Riddle {foundIds.length + 1} of {HIDDEN_EGGS.length} · {nextClueEgg.typeLabel}
                </p>
                <p className="mt-1 text-[#FFF4D8]">{nextClueEgg.clue}</p>
              </div>
            ) : (
              <div className="rounded-xl border border-[#E6C27A]/30 bg-[#091811]/95 px-4 py-3">
                <p className="text-xs font-semibold tracking-wider text-[#E6C27A] uppercase">
                  Field Notes — Deduce Real Eggs From Decoys ({freeFieldClues.length} Active Leads)
                </p>
                <div className="mt-2 grid grid-cols-1 gap-2 md:grid-cols-3">
                  {freeFieldClues.map((egg) => (
                    <div
                      key={egg.id}
                      className="rounded-lg border border-[#E6C27A]/15 bg-[#06100B] px-3 py-2 text-xs leading-relaxed text-[#E4ECE6]"
                    >
                      <span className="block font-semibold text-[#E6C27A]">{egg.typeLabel}</span>
                      {egg.clue}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {spyglassHint && (
              <p className="rounded-lg border border-[#E6C27A]/40 bg-[#132C20]/90 px-3.5 py-2 text-xs font-medium text-[#FFF4D8]">
                {spyglassHint}
              </p>
            )}

            {feedbackBanner && (
              <div
                className={`rounded-lg border px-3.5 py-2 text-xs ${
                  feedbackBanner.tone === 'found'
                    ? 'border-[#3D8C61]/60 bg-[#0F2A1C] text-[#DFF5E8]'
                    : feedbackBanner.tone === 'decoy'
                      ? 'border-[#B94A5A]/50 bg-[#2A0E14] text-[#FADAD8]'
                      : 'border-[#E6C27A]/35 bg-[#0B1812] text-[#F7E7CE]'
                }`}
              >
                <span className="font-semibold">{feedbackBanner.title}: </span>
                <span>{feedbackBanner.detail}</span>
              </div>
            )}
          </div>
        )}

        {/* Interactive Botanical Garden Hunt Canvas */}
        <div
          ref={gardenRef}
          onClick={handleGardenCanvasClick}
          onPointerMove={(e) => {
            if (!gardenRef.current) return;
            const rect = gardenRef.current.getBoundingClientRect();
            setPointerPct({
              x: ((e.clientX - rect.left) / Math.max(1, rect.width)) * 100,
              y: ((e.clientY - rect.top) / Math.max(1, rect.height)) * 100,
            });
          }}
          onPointerLeave={() => setPointerPct(null)}
          className="relative mt-4 aspect-[16/10] w-full cursor-crosshair overflow-hidden rounded-xl border border-[#E6C27A]/25 bg-[#07130D] sm:aspect-[16/9]"
        >
          <img
            src="/src/assets/images/easter_garden_hunt_bg_1797413146085.jpg"
            alt="Twilight botanical estate garden with stone lantern and spring hedges"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover select-none"
          />

          {/* Darkness & Moving Lantern Spotlight Layer */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 transition-opacity duration-300"
            style={{
              background:
                visibilityMode === 'night' && pointerPct
                  ? `radial-gradient(circle 115px at ${pointerPct.x}% ${pointerPct.y}%, rgba(255, 240, 195, 0.08) 0%, rgba(5, 11, 8, 0.72) 55%, rgba(4, 9, 6, 0.9) 100%)`
                  : visibilityMode === 'night'
                    ? 'rgba(4, 9, 6, 0.82)'
                    : 'linear-gradient(to top, rgba(0,0,0,0.52) 0%, rgba(0,0,0,0.12) 45%, rgba(0,0,0,0.28) 100%)',
            }}
          />

          {/* 22 Identical Camouflaged Candidate Spots (12 Real Eggs + 10 Decoys) */}
          {candidateSpots.map((spot) => {
            const isEggFound = spot.kind === 'egg' && foundIds.includes(spot.id);
            const isDecoyChecked = spot.kind === 'decoy' && checkedDecoys.includes(spot.id);

            const nearLantern =
              pointerPct !== null &&
              Math.hypot(spot.xPercent - pointerPct.x, spot.yPercent - pointerPct.y) < 14;

            const isHiddenInDarkness =
              visibilityMode === 'night' && !isEggFound && !isDecoyChecked && !nearLantern;

            return (
              <button
                key={spot.id}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  inspectCandidate(spot);
                }}
                disabled={isEggFound || isDecoyChecked}
                aria-label={
                  isEggFound
                    ? `Found ${spot.data.title}`
                    : isDecoyChecked
                      ? `Empty decoy: ${spot.spot}`
                      : `Inspect ${spot.spot}`
                }
                style={{ left: `${spot.xPercent}%`, top: `${spot.yPercent}%` }}
                className={`group absolute -translate-x-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full transition-opacity duration-200 focus-visible:outline-2 focus-visible:outline-[#E6C27A] ${
                  isEggFound || isDecoyChecked ? 'cursor-default' : 'cursor-pointer'
                } ${isHiddenInDarkness ? 'opacity-0' : 'opacity-100'}`}
              >
                {isEggFound ? (
                  <motion.div
                    initial={reducedMotion ? { scale: 1 } : { scale: 0.3, y: 8 }}
                    animate={{ scale: 0.86, y: 0 }}
                    transition={{ type: 'spring', stiffness: 280, damping: 18 }}
                    className="drop-shadow-[0_0_12px_rgba(230,194,122,0.7)]"
                  >
                    <EggBadgeSvg
                      shellColor={spot.data.shellColor}
                      accentColor={spot.data.accentColor}
                    />
                  </motion.div>
                ) : isDecoyChecked ? (
                  <span className="flex h-6 w-6 items-center justify-center rounded-full border border-[#B94A5A]/45 bg-[#1B0B0E]/75 text-[#E5989B]">
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                ) : (
                  <span
                    className={`flex h-5 w-5 items-center justify-center rounded-full border transition-all duration-200 ${
                      nearLantern
                        ? 'scale-110 border-[#E6C27A]/65 bg-[#091810]/65 shadow-[0_0_12px_rgba(230,194,122,0.35)]'
                        : 'border-[#F7E7CE]/22 bg-[#060E0A]/30 group-hover:scale-110 group-hover:border-[#E6C27A]/70 group-hover:bg-[#0B1E14]/65'
                    }`}
                  >
                    <span className="h-1 w-1 rounded-full bg-[#F7E7CE]/45 group-hover:bg-[#E6C27A]" />
                  </span>
                )}
              </button>
            );
          })}

          {/* Victory Overlay inside Garden Frame */}
          <AnimatePresence>
            {allFound && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={(e) => e.stopPropagation()}
                className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-black/80 p-6 text-center"
              >
                <p className="text-xs tracking-[0.26em] text-[#E6C27A] uppercase">
                  Hunt Complete · Rank: {detectiveRank}
                </p>
                <h2 className="font-editorial luxury-gold-text mt-2 text-3xl font-semibold sm:text-5xl">
                  All 12 Spring Treasures Found!
                </h2>
                <p className="mt-3 max-w-md text-sm text-[#F7E7CE]/90">
                  Uncovered in {attempts} inspections ({accuracyPct}% accuracy, {checkedDecoys.length} decoys checked). From botanical hard-boiled shells to foil chocolates and fillable capsules—nothing escaped your deduction!
                </p>
                <button
                  type="button"
                  onClick={handleResetHunt}
                  className="mt-6 inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full border border-[#E6C27A]/70 bg-[#5E101D] px-6 py-2 text-sm font-semibold text-[#FFF4D8] hover:bg-[#7A1624] whitespace-nowrap shrink-0"
                >
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  <span>Play Hunt Again</span>
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Last Discovered Egg Detail Strip + Egg Type Breakdown */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#E6C27A]/20 bg-[#07110D]/90 px-4 py-3">
          {lastFound ? (
            <div className="flex min-w-0 flex-1 items-center gap-4">
              <EggBadgeSvg shellColor={lastFound.shellColor} accentColor={lastFound.accentColor} />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#E6C27A]">
                  <span className="font-semibold uppercase tracking-wider">{lastFound.typeLabel}</span>
                  <span aria-hidden="true">·</span>
                  <span>{lastFound.spot}</span>
                </div>
                <p className="mt-0.5 text-sm font-semibold text-[#FFF4D8]">{lastFound.title}</p>
                <p className="text-xs text-[#C7D3CC]">{lastFound.surprise}</p>
              </div>
            </div>
          ) : (
            <p className="py-1 text-xs text-[#A8B5AD] sm:text-sm">
              Cross-reference the clue above with the garden scenery. Beware: 10 of the 22 camouflaged nooks are empty decoys!
            </p>
          )}

          <div className="flex items-center gap-3 text-xs text-[#A8B5AD]">
            <span className="tabular-nums">Hard-Boiled: {typeCounts.hardBoiled}/4</span>
            <span aria-hidden="true" className="text-[#E6C27A]/40">·</span>
            <span className="tabular-nums">Chocolates: {typeCounts.foilChocolate}/4</span>
            <span aria-hidden="true" className="text-[#E6C27A]/40">·</span>
            <span className="tabular-nums">Fillable: {typeCounts.fillablePlastic}/4</span>
          </div>
        </div>

        {/* 12-Slot Spring Basket Tray */}
        <div className="mt-3 grid grid-cols-6 gap-2 sm:grid-cols-12">
          {HIDDEN_EGGS.map((egg) => {
            const isCollected = foundIds.includes(egg.id);
            const isSelected = lastFound?.id === egg.id;
            return (
              <button
                key={egg.id}
                type="button"
                disabled={!isCollected}
                onClick={() => isCollected && setLastFound(egg)}
                aria-label={isCollected ? `Inspect ${egg.title}` : 'Undiscovered egg slot'}
                className={`flex h-11 items-center justify-center rounded-lg border transition-all ${
                  isCollected
                    ? isSelected
                      ? 'cursor-pointer border-[#E6C27A] bg-[#132B20] shadow-[0_0_16px_rgba(230,194,122,0.28)]'
                      : 'cursor-pointer border-[#E6C27A]/35 bg-[#091811] hover:border-[#E6C27A]/70'
                    : 'cursor-default border-[#E6C27A]/10 bg-[#060E0B]/60 opacity-45'
                }`}
              >
                {isCollected ? (
                  <EggBadgeSvg shellColor={egg.shellColor} accentColor={egg.accentColor} size="sm" />
                ) : (
                  <span className="h-4 w-3 rounded-full border border-dashed border-[#E6C27A]/30" aria-hidden="true" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Heritage, Symbolism & Origins Editorial Section */}
      <div className="mt-14">
        <div className="mb-8 text-center">
          <p className="text-xs tracking-[0.26em] text-[#E6C27A]/80 uppercase">
            Heritage &amp; Meaning
          </p>
          <h2 className="font-editorial mt-1 text-3xl font-semibold text-[#F7E7CE] sm:text-4xl">
            Why We Hunt for Eggs Every Spring
          </h2>
        </div>

        {/* 4 Editorial Pillars */}
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {HERITAGE_PILLARS.map((pillar) => (
            <article
              key={pillar.index}
              className="luxury-surface rounded-2xl border border-[#E6C27A]/25 p-6 sm:p-7"
            >
              <p className="text-xs font-semibold tracking-[0.22em] text-[#E6C27A] uppercase">
                {pillar.index}. {pillar.title}
              </p>
              <p className="mt-3 text-sm leading-relaxed text-[#F7E7CE]/90 sm:text-base">
                {pillar.summary}
              </p>
            </article>
          ))}
        </div>

        {/* Interactive Historical Origins Timeline */}
        <div className="luxury-surface mt-8 rounded-2xl border border-[#E6C27A]/30 p-6 sm:p-8">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-[#E6C27A]/15 pb-4">
            <div>
              <p className="text-xs tracking-[0.22em] text-[#E6C27A]/80 uppercase">
                Historical Journey
              </p>
              <h3 className="font-editorial mt-1 text-2xl font-semibold text-[#FFF4D8]">
                From 16th-Century Germany to Spring Gatherings Today
              </h3>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {ORIGIN_ERAS.map((era) => {
              const active = era.id === activeEraId;
              return (
                <button
                  key={era.id}
                  type="button"
                  onClick={() => setActiveEraId(era.id)}
                  className={`cursor-pointer rounded-lg border px-4 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'border-[#E6C27A] bg-[#5E101D] text-[#FFF4D8]'
                      : 'border-[#E6C27A]/25 bg-[#08120E] text-[#C7D3CC] hover:border-[#E6C27A]/55'
                  }`}
                >
                  {era.era} · {era.region}
                </button>
              );
            })}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeEra.id}
              initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="mt-6 rounded-xl border border-[#E6C27A]/20 bg-[#07110D]/85 p-5 sm:p-6"
            >
              <p className="text-xs tracking-[0.2em] text-[#E6C27A] uppercase">
                {activeEra.era} · {activeEra.region}
              </p>
              <h4 className="font-editorial mt-1 text-2xl font-semibold text-[#FFF4D8]">
                {activeEra.title}
              </h4>
              <p className="mt-2.5 text-sm leading-relaxed text-[#C7D3CC] sm:text-base">
                {activeEra.detail}
              </p>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
