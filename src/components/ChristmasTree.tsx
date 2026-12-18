import { motion } from 'framer-motion';

interface ChristmasTreeProps {
  variant?: 'silhouette' | 'grand';
  className?: string;
  reducedMotion?: boolean;
}

const ORNAMENTS = [
  { cx: 160, cy: 118, r: 5.5, color: '#E6C27A', delay: 0.1 },
  { cx: 138, cy: 156, r: 6.5, color: '#B92B3E', delay: 0.4 },
  { cx: 184, cy: 168, r: 6, color: '#FFF2CC', delay: 0.7 },
  { cx: 122, cy: 212, r: 7, color: '#E6C27A', delay: 0.25 },
  { cx: 164, cy: 222, r: 6.5, color: '#2F8F5B', delay: 0.55 },
  { cx: 202, cy: 216, r: 6.5, color: '#B92B3E', delay: 0.85 },
  { cx: 104, cy: 274, r: 7.5, color: '#FFF2CC', delay: 0.35 },
  { cx: 146, cy: 282, r: 7, color: '#B92B3E', delay: 0.65 },
  { cx: 186, cy: 278, r: 7.5, color: '#E6C27A', delay: 0.95 },
  { cx: 220, cy: 288, r: 6.5, color: '#2F8F5B', delay: 0.15 },
  { cx: 92, cy: 334, r: 7.5, color: '#E6C27A', delay: 0.5 },
  { cx: 134, cy: 342, r: 7, color: '#FFF2CC', delay: 0.8 },
  { cx: 174, cy: 340, r: 7.5, color: '#B92B3E', delay: 0.3 },
  { cx: 214, cy: 342, r: 7, color: '#E6C27A', delay: 0.6 },
];

const MICRO_LIGHTS = [
  { cx: 150, cy: 136, delay: 0.2 },
  { cx: 174, cy: 144, delay: 0.9 },
  { cx: 144, cy: 186, delay: 0.5 },
  { cx: 176, cy: 194, delay: 1.1 },
  { cx: 118, cy: 244, delay: 0.3 },
  { cx: 154, cy: 252, delay: 0.7 },
  { cx: 194, cy: 246, delay: 1.3 },
  { cx: 108, cy: 306, delay: 0.6 },
  { cx: 152, cy: 312, delay: 0.1 },
  { cx: 196, cy: 310, delay: 0.8 },
  { cx: 230, cy: 320, delay: 1.0 },
];

export function ChristmasTree({
  variant = 'silhouette',
  className = '',
  reducedMotion = false,
}: ChristmasTreeProps) {
  const isGrand = variant === 'grand';

  return (
    <div className={`relative select-none ${className}`} aria-hidden="true">
      {/* Warm ambient tree aura */}
      <div
        className="pointer-events-none absolute inset-0 rounded-full blur-3xl"
        style={{
          background: isGrand
            ? 'radial-gradient(circle, rgba(230,194,122,0.22) 0%, rgba(18,44,32,0.35) 45%, transparent 72%)'
            : 'radial-gradient(circle, rgba(230,194,122,0.12) 0%, rgba(11,27,20,0.3) 50%, transparent 72%)',
        }}
      />

      <svg viewBox="0 0 320 410" className="relative h-full w-full overflow-visible">
        <defs>
          <linearGradient id={`treeFill-${variant}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={isGrand ? '#1C4733' : '#10281D'} />
            <stop offset="55%" stopColor={isGrand ? '#102C1F' : '#0A1A13'} />
            <stop offset="100%" stopColor="#06100B" />
          </linearGradient>
          <linearGradient id={`goldGarland-${variant}`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="rgba(230,194,122,0.15)" />
            <stop offset="50%" stopColor="rgba(255,242,204,0.85)" />
            <stop offset="100%" stopColor="rgba(230,194,122,0.15)" />
          </linearGradient>
          <filter id={`ornamentGlow-${variant}`} x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation="3.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Trunk & Brass Stand */}
        <rect x="147" y="346" width="26" height="42" rx="3" fill="#2B1A12" />
        <ellipse cx="160" cy="390" rx="44" ry="8" fill="rgba(230, 194, 122, 0.18)" />

        {/* Layered Architectural Pine Tiers */}
        <path
          d="M160 356 L62 356 Q104 316 116 292 L78 292 Q116 254 128 228 L94 228 Q130 186 140 162 L112 162 Q144 114 160 68 Q176 114 208 162 L180 162 Q190 186 226 228 L192 228 Q204 254 242 292 L204 292 Q216 316 258 356 Z"
          fill={`url(#treeFill-${variant})`}
          stroke="rgba(230, 194, 122, 0.28)"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />

        {/* Delicate Golden Garland Draping */}
        <path
          d="M126 150 Q162 174 196 156 M106 218 Q162 248 214 224 M86 284 Q162 320 236 288 M72 344 Q160 374 248 346"
          fill="none"
          stroke={`url(#goldGarland-${variant})`}
          strokeWidth={isGrand ? '1.8' : '1.2'}
          strokeLinecap="round"
          opacity={isGrand ? 0.85 : 0.48}
        />

        {/* Radiant Star Topper */}
        <motion.g
          transform="translate(160, 56)"
          animate={
            reducedMotion
              ? undefined
              : { scale: [1, 1.12, 1], opacity: [0.88, 1, 0.88] }
          }
          transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
          filter={`url(#ornamentGlow-${variant})`}
        >
          <path
            d="M0 -18 L4.5 -5.5 L17.5 -5.5 L7 2.8 L11 15.5 L0 8 L-11 15.5 L-7 2.8 L-17.5 -5.5 L-4.5 -5.5 Z"
            fill="#FFF2CC"
            stroke="#D4AF37"
            strokeWidth="1"
          />
        </motion.g>

        {/* Glowing Ornaments */}
        {ORNAMENTS.map((o, idx) => (
          <motion.g
            key={idx}
            initial={reducedMotion ? { opacity: 1 } : { opacity: 0.45 }}
            animate={
              reducedMotion
                ? { opacity: 1 }
                : { opacity: [0.65, 1, 0.65], scale: [0.95, 1.06, 0.95] }
            }
            transition={{
              duration: 2.8 + (idx % 3) * 0.6,
              delay: o.delay,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
            style={{ transformOrigin: `${o.cx}px ${o.cy}px` }}
            filter={`url(#ornamentGlow-${variant})`}
          >
            <circle cx={o.cx} cy={o.cy} r={o.r} fill={o.color} />
            <circle cx={o.cx - o.r * 0.3} cy={o.cy - o.r * 0.3} r={o.r * 0.25} fill="#FFFFFF" opacity="0.65" />
          </motion.g>
        ))}

        {/* Twinkling Micro Fairy Lights */}
        {MICRO_LIGHTS.map((l, idx) => (
          <motion.circle
            key={`light-${idx}`}
            cx={l.cx}
            cy={l.cy}
            r={isGrand ? 2.6 : 1.9}
            fill="#FFF4D8"
            animate={
              reducedMotion
                ? { opacity: 0.85 }
                : { opacity: [0.25, 1, 0.25] }
            }
            transition={{
              duration: 2.1 + (idx % 4) * 0.4,
              delay: l.delay,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          />
        ))}
      </svg>
    </div>
  );
}
