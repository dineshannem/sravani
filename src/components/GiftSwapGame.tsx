import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Dices,
  Pause,
  Play,
  Plus,
  RotateCcw,
  ScrollText,
  Shuffle,
  Sparkles,
  Trash2,
  Users,
} from 'lucide-react';
import {
  DEFAULT_PLAYERS,
  DICE_RULES,
  DiceRule,
  SWAP_GIFTS,
  SWAP_POEMS,
  SwapGift,
} from '../data/partyGames';
import { festiveAudio } from '../utils/festiveAudio';

type SwapMode = 'dice' | 'poem';
type GameState = 'SETUP' | 'PLAYING' | 'SUMMARY';

const DIE_PIP_POSITIONS: Record<number, number[]> = {
  1: [4],
  2: [0, 8],
  3: [0, 4, 8],
  4: [0, 2, 6, 8],
  5: [0, 2, 4, 6, 8],
  6: [0, 2, 3, 5, 6, 8],
};

function DieFacePips({ face }: { face: number }) {
  const active = DIE_PIP_POSITIONS[face] ?? [4];
  return (
    <div className="grid h-10 w-10 grid-cols-3 grid-rows-3 place-items-center gap-0.5" aria-hidden="true">
      {Array.from({ length: 9 }, (_, cell) => (
        <span
          key={cell}
          className={`h-2 w-2 rounded-full transition-opacity duration-150 ${
            active.includes(cell) ? 'bg-[#1D0B07] shadow-[inset_0_1px_1px_rgba(255,244,216,0.3)] opacity-100' : 'opacity-0'
          }`}
        />
      ))}
    </div>
  );
}

interface GiftSwapGameProps {
  onCelebrationBurst?: () => void;
  reducedMotion?: boolean;
}

export function GiftSwapGame({ onCelebrationBurst, reducedMotion = false }: GiftSwapGameProps) {
  const [gameState, setGameState] = useState<GameState>('SETUP');
  const [mode, setMode] = useState<SwapMode>('dice');
  const [players, setPlayers] = useState<string[]>(DEFAULT_PLAYERS);
  const [newPlayerName, setNewPlayerName] = useState('');
  const [giftsBySeat, setGiftsBySeat] = useState<SwapGift[]>(() =>
    DEFAULT_PLAYERS.map((_, idx) => SWAP_GIFTS[idx % SWAP_GIFTS.length]),
  );

  // Dice Swap State
  const [activeRoller, setActiveRoller] = useState(0);
  const [round, setRound] = useState(1);
  const maxRounds = 8;
  const [isRolling, setIsRolling] = useState(false);
  const [currentDie, setCurrentDie] = useState(1);
  const [lastRule, setLastRule] = useState<DiceRule | null>(null);
  const [diceRotation, setDiceRotation] = useState({ x: 18, y: -22, z: 0 });
  const [swapBanner, setSwapBanner] = useState<string>('Roll the gilded die to pass gifts around the circle.');

  // Poem Swap State
  const [selectedPoemId, setSelectedPoemId] = useState(SWAP_POEMS[0].id);
  const [lineIndex, setLineIndex] = useState(0);
  const [isAutoReading, setIsAutoReading] = useState(false);
  const [poemFinishing, setPoemFinishing] = useState(false);
  const [readingSpeedMs, setReadingSpeedMs] = useState<2800 | 1900>(2800);
  const [passFlash, setPassFlash] = useState<'LEFT' | 'RIGHT' | null>(null);
  const activeLineRef = useRef<HTMLDivElement | null>(null);

  const selectedPoem = useMemo(
    () => SWAP_POEMS.find((p) => p.id === selectedPoemId) ?? SWAP_POEMS[0],
    [selectedPoemId],
  );

  const timersRef = useRef<number[]>([]);
  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => {
    return () => clearTimers();
  }, []);

  const rotateGifts = (dir: 'LEFT' | 'RIGHT', steps = 1) => {
    setGiftsBySeat((prev) => {
      const n = prev.length;
      if (n <= 1) return prev;
      const next = [...prev];
      if (dir === 'LEFT') {
        // Clockwise pass: seat i receives from (i - steps + n) % n
        for (let i = 0; i < n; i++) {
          next[i] = prev[(i - (steps % n) + n) % n];
        }
      } else {
        // Counter-clockwise pass: seat i receives from (i + steps) % n
        for (let i = 0; i < n; i++) {
          next[i] = prev[(i + steps) % n];
        }
      }
      return next;
    });
  };

  const swapAcross = (seatIndex: number) => {
    setGiftsBySeat((prev) => {
      const n = prev.length;
      if (n < 2) return prev;
      const partner = (seatIndex + Math.floor(n / 2)) % n;
      const next = [...prev];
      const temp = next[seatIndex];
      next[seatIndex] = next[partner];
      next[partner] = temp;
      return next;
    });
  };

  const handleAddPlayer = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newPlayerName.trim();
    if (!trimmed || players.length >= 8) return;
    setPlayers((prev) => [...prev, trimmed]);
    setNewPlayerName('');
  };

  const handleRemovePlayer = (idx: number) => {
    if (players.length <= 4) return;
    setPlayers((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleRenamePlayer = (idx: number, nextName: string) => {
    setPlayers((prev) => prev.map((p, i) => (i === idx ? nextName : p)));
  };

  const handleShufflePlayers = () => {
    setPlayers((prev) => {
      const copy = [...prev];
      for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      return copy;
    });
  };

  const startGame = () => {
    clearTimers();
    const cleanedPlayers = players.map((p, idx) => p.trim() || `Guest ${idx + 1}`);
    setPlayers(cleanedPlayers);
    const initialGifts = cleanedPlayers.map((_, idx) => SWAP_GIFTS[idx % SWAP_GIFTS.length]);
    setGiftsBySeat(initialGifts);
    setActiveRoller(0);
    setRound(1);
    setIsRolling(false);
    setLastRule(null);
    setLineIndex(0);
    setIsAutoReading(false);
    setPoemFinishing(false);
    setPassFlash(null);
    setSwapBanner(
      mode === 'dice'
        ? `${cleanedPlayers[0]} opens Round 1—roll the gilded die!`
        : 'Press Auto-Read Story or Next Line to begin the Left-Right Swap poem!',
    );
    setGameState('PLAYING');
  };

  const handleRollDice = () => {
    if (isRolling || gameState !== 'PLAYING') return;
    setIsRolling(true);
    festiveAudio.playDiceRoll();

    const rolledFace = Math.floor(Math.random() * 6) + 1;
    const rule = DICE_RULES[rolledFace - 1];

    // Spin cube dramatically
    const faceTargets: Record<number, { x: number; y: number }> = {
      1: { x: 0, y: 0 },
      2: { x: 0, y: -90 },
      3: { x: 90, y: 0 },
      4: { x: -90, y: 0 },
      5: { x: 0, y: 90 },
      6: { x: 0, y: 180 },
    };
    const target = faceTargets[rolledFace];
    setDiceRotation((prev) => ({
      x: prev.x + 360 + (target.x - (prev.x % 360)),
      y: prev.y + 540 + (target.y - (prev.y % 360)),
      z: 0,
    }));

    const t = window.setTimeout(() => {
      setCurrentDie(rolledFace);
      setLastRule(rule);

      if (rule.action === 'left1') {
        rotateGifts('LEFT', 1);
        festiveAudio.playSwapPass('LEFT');
        setPassFlash('LEFT');
      } else if (rule.action === 'right1') {
        rotateGifts('RIGHT', 1);
        festiveAudio.playSwapPass('RIGHT');
        setPassFlash('RIGHT');
      } else if (rule.action === 'left2') {
        rotateGifts('LEFT', 2);
        festiveAudio.playSwapPass('LEFT');
        setPassFlash('LEFT');
      } else if (rule.action === 'right2') {
        rotateGifts('RIGHT', 2);
        festiveAudio.playSwapPass('RIGHT');
        setPassFlash('RIGHT');
      } else if (rule.action === 'across') {
        swapAcross(activeRoller);
        festiveAudio.playCardTransition();
      } else {
        rotateGifts('LEFT', 1);
        festiveAudio.playSwapPass('LEFT');
        setPassFlash('LEFT');
      }

      const rollerName = players[activeRoller];
      setSwapBanner(`${rollerName} rolled ${rolledFace}: ${rule.title}`);

      const flashClear = window.setTimeout(() => setPassFlash(null), 650);
      timersRef.current.push(flashClear);

      if (round >= maxRounds) {
        const endTimer = window.setTimeout(() => {
          setIsRolling(false);
          setGameState('SUMMARY');
          festiveAudio.playGiftBurst();
          onCelebrationBurst?.();
        }, 900);
        timersRef.current.push(endTimer);
      } else {
        setRound((r) => r + 1);
        setActiveRoller((p) => (p + 1) % players.length);
        setIsRolling(false);
      }
    }, reducedMotion ? 120 : 620);

    timersRef.current.push(t);
  };

  // Left-Right Poem Step Logic
  const advancePoemLine = () => {
    if (poemFinishing || gameState !== 'PLAYING') return;
    const line = selectedPoem.lines[lineIndex];
    if (!line) return;

    line.passes.forEach((dir, idx) => {
      const id = window.setTimeout(() => {
        rotateGifts(dir, 1);
        festiveAudio.playSwapPass(dir);
        setPassFlash(dir);
        setSwapBanner(`Heard "${dir}" — all gifts pass ${dir === 'LEFT' ? 'clockwise' : 'counter-clockwise'}!`);
        const cId = window.setTimeout(() => setPassFlash(null), 500);
        timersRef.current.push(cId);
      }, idx * 450);
      timersRef.current.push(id);
    });

    if (lineIndex >= selectedPoem.lines.length - 1) {
      setPoemFinishing(true);
      setIsAutoReading(false);
      const finishDelay = line.passes.length * 450 + 950;
      const doneId = window.setTimeout(() => {
        setPoemFinishing(false);
        setGameState('SUMMARY');
        festiveAudio.playGiftBurst();
        onCelebrationBurst?.();
      }, finishDelay);
      timersRef.current.push(doneId);
    } else {
      setLineIndex((i) => i + 1);
    }
  };

  useEffect(() => {
    if (gameState === 'PLAYING' && mode === 'poem' && activeLineRef.current) {
      activeLineRef.current.scrollIntoView({
        block: 'nearest',
        behavior: reducedMotion ? 'auto' : 'smooth',
      });
    }
  }, [lineIndex, gameState, mode, reducedMotion]);

  useEffect(() => {
    if (!isAutoReading || poemFinishing || gameState !== 'PLAYING' || mode !== 'poem') return;
    const id = window.setTimeout(() => {
      advancePoemLine();
    }, readingSpeedMs);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAutoReading, poemFinishing, gameState, mode, lineIndex, readingSpeedMs]);

  const highlightPoemText = (text: string) => {
    const tokens = text.split(/(LEFT|RIGHT)/g);
    return tokens.map((tok, i) => {
      if (tok === 'LEFT') {
        return (
          <span
            key={i}
            className="mx-0.5 inline-block rounded px-1.5 py-0.5 font-bold text-[#FFF4D8] bg-[#8E182B] border border-[#E6C27A]/60"
          >
            LEFT
          </span>
        );
      }
      if (tok === 'RIGHT') {
        return (
          <span
            key={i}
            className="mx-0.5 inline-block rounded px-1.5 py-0.5 font-bold text-[#FFF4D8] bg-[#165134] border border-[#E6C27A]/60"
          >
            RIGHT
          </span>
        );
      }
      return <span key={i}>{tok}</span>;
    });
  };

  return (
    <section className="relative z-30 mx-auto flex min-h-screen w-full max-w-6xl flex-col items-center px-4 pt-24 pb-16">
      {/* Header */}
      <header className="mx-auto max-w-3xl text-center">
        <p className="text-xs tracking-[0.26em] text-[#E6C27A]/85 uppercase">
          Interactive Tabletop Exchange
        </p>
        <h1 className="font-editorial mt-2 text-3xl font-semibold sm:text-5xl">
          <span className="luxury-gold-text">Dice &amp; Left-Right Gift Swap</span>
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[#C7D3CC] sm:text-base">
          Pass wrapped gifts and surprise eggs around the table using gilded dice rolls or a live Left-Right holiday poem—zero standard stealing required.
        </p>
      </header>

      {/* Setup Menu */}
      {gameState === 'SETUP' && (
        <motion.div
          initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="luxury-surface mt-8 w-full max-w-3xl rounded-2xl border border-[#E6C27A]/30 p-6 sm:p-9"
        >
          {/* Mode Selector */}
          <div className="mb-7">
            <span className="mb-3 block text-xs tracking-[0.2em] text-[#E6C27A]/85 uppercase">
              Choose Exchange Mode
            </span>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setMode('dice')}
                className={`flex cursor-pointer items-start gap-3.5 rounded-xl border p-4 text-left transition-all ${
                  mode === 'dice'
                    ? 'border-[#E6C27A] bg-[#132B20] shadow-[0_0_24px_rgba(230,194,122,0.18)]'
                    : 'border-[#E6C27A]/20 bg-[#07110D]/70 hover:border-[#E6C27A]/45'
                }`}
              >
                <Dices className="mt-0.5 h-5 w-5 shrink-0 text-[#E6C27A]" aria-hidden="true" />
                <div>
                  <p className="font-semibold text-[#FFF4D8]">Dice Roll Swap</p>
                  <p className="mt-1 text-xs leading-relaxed text-[#A8B5AD]">
                    Take turns rolling the golden die to pass Left, Right, Double-Leap, or trade Across the table.
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setMode('poem')}
                className={`flex cursor-pointer items-start gap-3.5 rounded-xl border p-4 text-left transition-all ${
                  mode === 'poem'
                    ? 'border-[#E6C27A] bg-[#132B20] shadow-[0_0_24px_rgba(230,194,122,0.18)]'
                    : 'border-[#E6C27A]/20 bg-[#07110D]/70 hover:border-[#E6C27A]/45'
                }`}
              >
                <ScrollText className="mt-0.5 h-5 w-5 shrink-0 text-[#E6C27A]" aria-hidden="true" />
                <div>
                  <p className="font-semibold text-[#FFF4D8]">Left-Right Story / Poem</p>
                  <p className="mt-1 text-xs leading-relaxed text-[#A8B5AD]">
                    Read or auto-play a festive poem; every “LEFT” or “RIGHT” cue sends gifts gliding in sync.
                  </p>
                </div>
              </button>
            </div>
          </div>

          {mode === 'poem' && (
            <div className="mb-7">
              <span className="mb-2.5 block text-xs tracking-[0.2em] text-[#E6C27A]/85 uppercase">
                Select Holiday Poem
              </span>
              <div className="flex flex-wrap gap-2">
                {SWAP_POEMS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setSelectedPoemId(p.id)}
                    className={`cursor-pointer rounded-lg border px-4 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      selectedPoemId === p.id
                        ? 'border-[#E6C27A] bg-[#5E101D] text-[#FFF4D8]'
                        : 'border-[#E6C27A]/25 bg-[#08120E] text-[#C7D3CC] hover:border-[#E6C27A]/55'
                    }`}
                  >
                    {p.title}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Player Circle Roster */}
          <div>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <span className="flex items-center gap-2 text-xs tracking-[0.2em] text-[#E6C27A]/85 uppercase">
                <Users className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Players Around the Table ({players.length}/8)</span>
              </span>
              <div className="flex items-center gap-3">
                <span className="text-xs text-[#A8B5AD]">4 to 8 guests</span>
                <button
                  type="button"
                  onClick={handleShufflePlayers}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[#E6C27A]/25 bg-[#08130E] px-2.5 py-1 text-xs text-[#E6C27A] transition-colors hover:border-[#E6C27A] whitespace-nowrap shrink-0"
                >
                  <Shuffle className="h-3 w-3" aria-hidden="true" />
                  <span>Shuffle Seats</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {players.map((name, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between gap-1.5 rounded-lg border border-[#E6C27A]/20 bg-[#08130E]/90 px-2.5 py-1.5 text-sm text-[#F7E7CE] focus-within:border-[#E6C27A]"
                >
                  <input
                    type="text"
                    value={name}
                    maxLength={18}
                    aria-label={`Seat ${idx + 1} guest name`}
                    onChange={(e) => handleRenamePlayer(idx, e.target.value)}
                    className="min-w-0 flex-1 bg-transparent text-sm text-[#F7E7CE] focus:outline-none"
                  />
                  {players.length > 4 && (
                    <button
                      type="button"
                      onClick={() => handleRemovePlayer(idx)}
                      aria-label={`Remove ${name}`}
                      className="cursor-pointer shrink-0 p-1 text-[#A8B5AD] hover:text-[#FF9AA8]"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  )}
                </div>
              ))}
            </div>

            {players.length < 8 && (
              <form onSubmit={handleAddPlayer} className="mt-3 flex gap-2">
                <input
                  type="text"
                  value={newPlayerName}
                  onChange={(e) => setNewPlayerName(e.target.value)}
                  maxLength={18}
                  placeholder="Add guest name..."
                  className="min-h-[42px] flex-1 rounded-lg border border-[#E6C27A]/25 bg-[#060E0B] px-3.5 text-sm text-[#F7E7CE] placeholder:text-[#7E8C84] focus:border-[#E6C27A] focus:outline-none"
                />
                <button
                  type="submit"
                  className="inline-flex min-h-[42px] cursor-pointer items-center gap-1.5 rounded-lg border border-[#E6C27A]/45 bg-[#122B20] px-4 text-sm font-medium text-[#F7E7CE] hover:border-[#E6C27A] whitespace-nowrap shrink-0"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>Add Guest</span>
                </button>
              </form>
            )}
          </div>

          <div className="mt-8 flex justify-center">
            <button
              type="button"
              onClick={startGame}
              className="inline-flex min-h-[50px] cursor-pointer items-center gap-2.5 rounded-full border border-[#E6C27A]/70 bg-gradient-to-r from-[#5E101D] via-[#84182A] to-[#5E101D] px-9 py-3 text-sm font-semibold tracking-[0.12em] text-[#FFF4D8] shadow-[0_0_32px_rgba(230,194,122,0.28)] transition-all hover:scale-[1.03] hover:border-[#FFF2CC] focus-visible:outline-2 focus-visible:outline-[#E6C27A] whitespace-nowrap shrink-0"
            >
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              <span>START EXCHANGE</span>
            </button>
          </div>
        </motion.div>
      )}

      {/* Active Playing Arena */}
      {gameState === 'PLAYING' && (
        <div className="mt-7 grid w-full grid-cols-1 items-start gap-6 lg:grid-cols-12">
          {/* Left / Main Circular Felt Table */}
          <div className="lg:col-span-7">
            <div className="relative mx-auto flex min-h-[470px] w-full max-w-[540px] flex-col items-center justify-between rounded-3xl border border-[#E6C27A]/35 bg-[#0B2217]/95 p-4 shadow-[0_28px_70px_rgba(0,0,0,0.85)] sm:min-h-[530px] sm:p-5">
              {/* Inner Felt Ring */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-8 top-12 bottom-12 rounded-full border border-dashed border-[#E6C27A]/22"
              />

              {/* Dedicated Top Directional Pass Flash Strip (prevents overlapping Seat 0) */}
              <div className="relative z-20 flex min-h-[28px] items-center justify-center">
                <AnimatePresence mode="wait">
                  {passFlash && (
                    <motion.div
                      key={passFlash}
                      initial={{ opacity: 0, y: -4, scale: 0.94 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0 }}
                      className="pointer-events-none flex items-center gap-2 rounded-full border border-[#E6C27A]/70 bg-[#5E101D] px-4 py-1 text-xs font-semibold tracking-wider text-[#FFF4D8]"
                    >
                      {passFlash === 'LEFT' ? (
                        <>
                          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>PASSING LEFT (CLOCKWISE)</span>
                        </>
                      ) : (
                        <>
                          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>PASSING RIGHT (COUNTER-CLOCKWISE)</span>
                        </>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Circular Seats */}
              <div className="relative h-[385px] w-full max-w-[460px] sm:h-[430px]">
                {players.map((playerName, idx) => {
                  const angle = (idx / players.length) * Math.PI * 2 - Math.PI / 2;
                  const rx = 38; // %
                  const ry = 35; // %
                  const leftPct = 50 + Math.cos(angle) * rx;
                  const topPct = 50 + Math.sin(angle) * ry;
                  const gift = giftsBySeat[idx];
                  const isTurn = mode === 'dice' && idx === activeRoller;

                  return (
                    <div
                      key={`${playerName}-${idx}`}
                      style={{ left: `${leftPct}%`, top: `${topPct}%` }}
                      className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center"
                    >
                      <motion.div
                        layout
                        layoutId={`gift-${gift.id}`}
                        transition={{ type: 'spring', stiffness: 260, damping: 24 }}
                        className={`flex h-13 w-13 flex-col items-center justify-center rounded-xl border shadow-lg sm:h-15 sm:w-15 ${
                          isTurn
                            ? 'border-[#FFF2CC] bg-[#5E101D] shadow-[0_0_24px_rgba(230,194,122,0.55)]'
                            : 'border-[#E6C27A]/40 bg-[#08130E]'
                        }`}
                      >
                        <span className="text-xl sm:text-2xl" aria-hidden="true">
                          {gift.emoji}
                        </span>
                      </motion.div>
                      <span
                        className={`mt-1 max-w-[88px] truncate text-center text-xs font-semibold ${
                          isTurn ? 'text-[#FFF4D8]' : 'text-[#E6C27A]/90'
                        }`}
                      >
                        {playerName}
                      </span>
                      <span className="max-w-[96px] truncate text-center text-[10px] text-[#A8B5AD]">
                        {gift.name}
                      </span>
                    </div>
                  );
                })}

                {/* Center Table Hub: 3D Tumbling Pip Die OR Live Poem Progress */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center">
                  {mode === 'dice' ? (
                    <div style={{ perspective: '600px' }}>
                      <motion.button
                        type="button"
                        onClick={handleRollDice}
                        disabled={isRolling}
                        aria-label={`Roll golden gift swap die, showing ${currentDie}`}
                        animate={
                          reducedMotion
                            ? undefined
                            : { rotateX: diceRotation.x, rotateY: diceRotation.y }
                        }
                        transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
                        style={{ transformStyle: 'preserve-3d' }}
                        className="relative flex h-16 w-16 cursor-pointer items-center justify-center rounded-xl border-2 border-[#FFF2CC]/85 bg-gradient-to-br from-[#F4D896] via-[#D4AF37] to-[#8C6A1D] shadow-[0_0_32px_rgba(230,194,122,0.45)] focus-visible:outline-2 focus-visible:outline-[#E6C27A]"
                      >
                        <DieFacePips face={currentDie} />
                      </motion.button>
                    </div>
                  ) : (
                    <div className="flex h-16 w-16 flex-col items-center justify-center rounded-full border border-[#E6C27A]/50 bg-[#07110D]/90 text-center shadow-[0_0_24px_rgba(230,194,122,0.2)]">
                      <ScrollText className="h-5 w-5 text-[#E6C27A]" aria-hidden="true" />
                      <span className="mt-0.5 text-[10px] tabular-nums text-[#F7E7CE]">
                        {lineIndex + 1}/{selectedPoem.lines.length}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Action Status Banner */}
              <p className="relative z-20 px-3 text-center text-xs font-medium text-[#F7E7CE]/90 sm:text-sm">
                {swapBanner}
              </p>
            </div>
          </div>

          {/* Right Control & Story Panel */}
          <div className="luxury-surface rounded-2xl border border-[#E6C27A]/30 p-6 lg:col-span-5">
            {mode === 'dice' ? (
              <div>
                <div className="flex items-center justify-between border-b border-[#E6C27A]/15 pb-3 text-xs tracking-[0.2em] text-[#E6C27A]/80 uppercase">
                  <span>Dice Swap</span>
                  <span className="tabular-nums text-[#F7E7CE]">
                    Round {round} / {maxRounds}
                  </span>
                </div>

                <div className="mt-5">
                  <p className="text-xs text-[#A8B5AD]">Active Roller</p>
                  <p className="font-editorial mt-0.5 text-3xl font-semibold text-[#FFF4D8]">
                    {players[activeRoller]}
                  </p>
                </div>

                {lastRule && (
                  <div className="mt-4 rounded-xl border border-[#E6C27A]/25 bg-[#07120D]/80 p-4">
                    <p className="text-xs font-semibold tracking-wider text-[#E6C27A] uppercase">
                      Rolled {lastRule.face} · {lastRule.title}
                    </p>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#C7D3CC]">
                      {lastRule.description}
                    </p>
                  </div>
                )}

                <div className="mt-6 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={handleRollDice}
                    disabled={isRolling}
                    className="inline-flex min-h-[46px] flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg border border-[#E6C27A]/70 bg-gradient-to-r from-[#5E101D] to-[#7A1624] px-5 py-2.5 text-sm font-semibold text-[#FFF4D8] shadow-[0_0_24px_rgba(230,194,122,0.25)] transition-all hover:border-[#FFF2CC] disabled:opacity-50 whitespace-nowrap shrink-0"
                  >
                    <Dices className="h-4 w-4" aria-hidden="true" />
                    <span>{isRolling ? 'Rolling…' : 'Roll Golden Die'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setGameState('SUMMARY');
                      festiveAudio.playGiftBurst();
                      onCelebrationBurst?.();
                    }}
                    className="inline-flex min-h-[46px] cursor-pointer items-center justify-center rounded-lg border border-[#E6C27A]/30 bg-[#0A1711] px-4 py-2.5 text-sm font-medium text-[#F7E7CE] hover:border-[#E6C27A] whitespace-nowrap shrink-0"
                  >
                    Unwrap Now
                  </button>
                </div>

                {/* Compact Roll Legend */}
                <div className="mt-6 border-t border-[#E6C27A]/15 pt-4">
                  <p className="mb-2.5 text-xs tracking-[0.18em] text-[#E6C27A]/75 uppercase">
                    Die Reference
                  </p>
                  <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs text-[#A8B5AD]">
                    {DICE_RULES.map((r) => (
                      <div key={r.face} className="flex items-center gap-2">
                        <span className="font-semibold tabular-nums text-[#E6C27A]">{r.face}.</span>
                        <span className="truncate">{r.title}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div>
                <div className="flex items-center justify-between border-b border-[#E6C27A]/15 pb-3 text-xs tracking-[0.2em] text-[#E6C27A]/80 uppercase">
                  <span>{selectedPoem.title}</span>
                  <span className="tabular-nums text-[#F7E7CE]">
                    Line {lineIndex + 1} / {selectedPoem.lines.length}
                  </span>
                </div>

                {/* Poem Stanzas Scroll Display */}
                <div className="mt-4 max-h-[260px] space-y-2.5 overflow-y-auto pr-1">
                  {selectedPoem.lines.map((line, idx) => {
                    const isCurrent = idx === lineIndex;
                    const isPast = idx < lineIndex;
                    return (
                      <div
                        key={idx}
                        ref={isCurrent ? activeLineRef : null}
                        className={`rounded-lg border px-3.5 py-2.5 text-sm leading-relaxed transition-all ${
                          isCurrent
                            ? 'border-[#E6C27A]/65 bg-[#122C20] text-[#FFF4D8] shadow-md'
                            : isPast
                              ? 'border-transparent bg-[#08130E]/40 text-[#7F8E86]'
                              : 'border-transparent bg-[#08130E]/70 text-[#C7D3CC]'
                        }`}
                      >
                        {highlightPoemText(line.text)}
                      </div>
                    );
                  })}
                </div>

                {/* Poem Controls */}
                <div className="mt-5 flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    disabled={poemFinishing}
                    onClick={() => setIsAutoReading((v) => !v)}
                    className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-lg border border-[#E6C27A]/70 bg-gradient-to-r from-[#5E101D] to-[#7A1624] px-5 py-2 text-sm font-semibold text-[#FFF4D8] hover:border-[#FFF2CC] disabled:opacity-50 whitespace-nowrap shrink-0"
                  >
                    {isAutoReading ? (
                      <>
                        <Pause className="h-4 w-4" aria-hidden="true" />
                        <span>Pause Story</span>
                      </>
                    ) : (
                      <>
                        <Play className="h-4 w-4" aria-hidden="true" />
                        <span>Auto-Read Story</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    disabled={poemFinishing}
                    onClick={() => {
                      setIsAutoReading(false);
                      advancePoemLine();
                    }}
                    className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-lg border border-[#E6C27A]/35 bg-[#0A1711] px-4 py-2 text-sm font-medium text-[#F7E7CE] hover:border-[#E6C27A] disabled:opacity-50 whitespace-nowrap shrink-0"
                  >
                    <span>{poemFinishing ? 'Wrapping Up…' : 'Next Line'}</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    onClick={() => setReadingSpeedMs((s) => (s === 2800 ? 1900 : 2800))}
                    className="inline-flex min-h-[44px] cursor-pointer items-center rounded-lg border border-[#E6C27A]/20 bg-[#07110D] px-3 py-2 text-xs text-[#A8B5AD] hover:text-[#F7E7CE] whitespace-nowrap shrink-0"
                  >
                    Pace: {readingSpeedMs === 2800 ? 'Relaxed' : 'Lively'}
                  </button>
                </div>
              </div>
            )}

            <div className="mt-5 flex justify-end border-t border-[#E6C27A]/15 pt-4">
              <button
                type="button"
                onClick={() => {
                  clearTimers();
                  setIsAutoReading(false);
                  setPoemFinishing(false);
                  setGameState('SETUP');
                }}
                className="cursor-pointer text-xs text-[#A8B5AD] underline-offset-4 hover:text-[#F7E7CE] hover:underline"
              >
                Change Mode or Players
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Unwrap Summary */}
      {gameState === 'SUMMARY' && (
        <motion.div
          initial={reducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="luxury-surface mt-8 w-full max-w-3xl rounded-2xl border border-[#E6C27A]/40 p-6 text-center sm:p-9"
        >
          <p className="text-xs tracking-[0.24em] text-[#E6C27A] uppercase">Exchange Complete</p>
          <h2 className="font-editorial luxury-gold-text mt-2 text-3xl font-semibold sm:text-4xl">
            Time to Unwrap Your Treasures!
          </h2>

          <div className="mt-6 grid grid-cols-1 gap-3 text-left sm:grid-cols-2">
            {players.map((playerName, idx) => {
              const gift = giftsBySeat[idx];
              return (
                <div
                  key={`${playerName}-${idx}`}
                  className="flex items-center gap-3.5 rounded-xl border border-[#E6C27A]/20 bg-[#08130E]/90 p-3.5"
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-[#E6C27A]/35 bg-[#122C20] text-2xl">
                    {gift.emoji}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-[#FFF4D8]">{playerName}</p>
                    <p className="truncate text-xs text-[#E6C27A]/90">{gift.name}</p>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={startGame}
              className="inline-flex min-h-[46px] cursor-pointer items-center gap-2 rounded-full border border-[#E6C27A]/70 bg-gradient-to-r from-[#5E101D] to-[#7A1624] px-7 py-2.5 text-sm font-semibold text-[#FFF4D8] hover:border-[#FFF2CC] whitespace-nowrap shrink-0"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>Play Again</span>
            </button>
            <button
              type="button"
              onClick={() => setGameState('SETUP')}
              className="inline-flex min-h-[46px] cursor-pointer items-center rounded-full border border-[#E6C27A]/30 bg-[#0A1711] px-6 py-2.5 text-sm font-medium text-[#F7E7CE] hover:border-[#E6C27A] whitespace-nowrap shrink-0"
            >
              Switch Mode
            </button>
          </div>
        </motion.div>
      )}
    </section>
  );
}
