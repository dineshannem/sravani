import { motion } from 'framer-motion';

interface ChristmasLightsProps {
  reducedMotion?: boolean;
  topOffsetClass?: string;
}

const BULBS = [
  { x: 4, y: 18, color: '#E6C27A', glow: 'rgba(230, 194, 122, 0.7)' },
  { x: 11.5, y: 31, color: '#B92B3E', glow: 'rgba(185, 43, 62, 0.65)' },
  { x: 19, y: 39, color: '#FFF1CC', glow: 'rgba(255, 241, 204, 0.75)' },
  { x: 27, y: 42, color: '#2F8F5B', glow: 'rgba(47, 143, 91, 0.6)' },
  { x: 35, y: 38, color: '#E6C27A', glow: 'rgba(230, 194, 122, 0.7)' },
  { x: 43, y: 29, color: '#B92B3E', glow: 'rgba(185, 43, 62, 0.65)' },
  { x: 50, y: 24, color: '#FFF1CC', glow: 'rgba(255, 241, 204, 0.78)' },
  { x: 57, y: 29, color: '#2F8F5B', glow: 'rgba(47, 143, 91, 0.6)' },
  { x: 65, y: 38, color: '#E6C27A', glow: 'rgba(230, 194, 122, 0.7)' },
  { x: 73, y: 42, color: '#B92B3E', glow: 'rgba(185, 43, 62, 0.65)' },
  { x: 81, y: 39, color: '#FFF1CC', glow: 'rgba(255, 241, 204, 0.75)' },
  { x: 88.5, y: 31, color: '#2F8F5B', glow: 'rgba(47, 143, 91, 0.6)' },
  { x: 96, y: 18, color: '#E6C27A', glow: 'rgba(230, 194, 122, 0.7)' },
];

export function ChristmasLights({
  reducedMotion = false,
  topOffsetClass = 'top-0',
}: ChristmasLightsProps) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed inset-x-0 z-10 h-24 overflow-hidden transition-all duration-300 ${topOffsetClass}`}
    >
      <svg
        viewBox="0 0 1000 90"
        preserveAspectRatio="none"
        className="h-full w-full"
      >
        <path
          d="M 0 10 Q 260 66 500 22 Q 740 66 1000 10"
          fill="none"
          stroke="rgba(230, 194, 122, 0.25)"
          strokeWidth="1.5"
        />
      </svg>

      {BULBS.map((bulb, idx) => (
        <motion.div
          key={idx}
          initial={reducedMotion ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.3 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{
            delay: reducedMotion ? 0 : idx * 0.11,
            duration: 0.55,
            ease: [0.16, 1, 0.3, 1],
          }}
          style={{
            left: `${bulb.x}%`,
            top: `${bulb.y}px`,
          }}
          className="absolute -translate-x-1/2"
        >
          {/* Socket cap */}
          <div className="mx-auto h-2 w-1.5 rounded-t-xs bg-[#1E2B24] border border-[#E6C27A]/30" />
          {/* Glowing glass bulb */}
          <div
            className={`h-3.5 w-2.5 rounded-full ${reducedMotion ? '' : 'animate-bulb'}`}
            style={{
              backgroundColor: bulb.color,
              animationDelay: `${idx * 0.23}s`,
              boxShadow: `0 0 14px 4px ${bulb.glow}, 0 0 30px 8px ${bulb.glow}`,
            }}
          />
        </motion.div>
      ))}
    </div>
  );
}
