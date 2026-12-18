import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

interface AmbientDecorProps {
  reducedMotion?: boolean;
}

export function AmbientDecor({ reducedMotion = false }: AmbientDecorProps) {
  const [parallax, setParallax] = useState({ x: 0, y: 0 });

  useEffect(() => {
    if (reducedMotion) return;
    const onMove = (e: PointerEvent) => {
      const nx = (e.clientX / window.innerWidth - 0.5) * 2;
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;
      setParallax({ x: nx, y: ny });
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [reducedMotion]);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-10 overflow-hidden">
      {/* Hanging Champagne & Burgundy Ornaments (Left & Right Framing) */}
      <div
        className="hidden sm:block absolute left-[6%] top-0 transition-transform duration-300 ease-out"
        style={{
          transform: `translate3d(${parallax.x * -10}px, ${parallax.y * -6}px, 0)`,
        }}
      >
        <div className="animate-sway flex flex-col items-center">
          <div className="h-24 w-px bg-gradient-to-b from-[#E6C27A]/40 to-[#E6C27A]/80" />
          <div className="h-2.5 w-3.5 rounded-t-sm border border-[#E6C27A]/60 bg-[#3B2F18]" />
          <div
            className="h-11 w-11 rounded-full border border-[#E6C27A]/40"
            style={{
              background:
                'radial-gradient(circle at 32% 28%, #FFF2CC 0%, #D4AF37 35%, #6A4E16 85%, #2D2006 100%)',
              boxShadow: '0 8px 24px rgba(230, 194, 122, 0.25)',
            }}
          />
        </div>
      </div>

      <div
        className="hidden md:block absolute left-[13%] top-0 transition-transform duration-300 ease-out"
        style={{
          transform: `translate3d(${parallax.x * -16}px, ${parallax.y * -10}px, 0)`,
        }}
      >
        <div className="animate-sway flex flex-col items-center" style={{ animationDelay: '1.2s' }}>
          <div className="h-36 w-px bg-gradient-to-b from-[#E6C27A]/30 to-[#E6C27A]/70" />
          <div className="h-2 w-3 rounded-t-sm border border-[#E6C27A]/50 bg-[#3B2F18]" />
          <div
            className="h-8 w-8 rounded-full border border-[#E6C27A]/30"
            style={{
              background:
                'radial-gradient(circle at 32% 28%, #FF9AA8 0%, #9E1B32 45%, #4A0B15 90%)',
              boxShadow: '0 8px 24px rgba(158, 27, 50, 0.3)',
            }}
          />
        </div>
      </div>

      <div
        className="hidden sm:block absolute right-[7%] top-0 transition-transform duration-300 ease-out"
        style={{
          transform: `translate3d(${parallax.x * 12}px, ${parallax.y * -8}px, 0)`,
        }}
      >
        <div className="animate-sway flex flex-col items-center" style={{ animationDelay: '0.6s' }}>
          <div className="h-28 w-px bg-gradient-to-b from-[#E6C27A]/40 to-[#E6C27A]/80" />
          <div className="h-2.5 w-3.5 rounded-t-sm border border-[#E6C27A]/60 bg-[#3B2F18]" />
          <div
            className="h-10 w-10 rounded-full border border-[#E6C27A]/35"
            style={{
              background:
                'radial-gradient(circle at 32% 28%, #FF9AA8 0%, #8E182B 45%, #3E0912 90%)',
              boxShadow: '0 8px 24px rgba(158, 27, 50, 0.28)',
            }}
          />
        </div>
      </div>

      <div
        className="hidden lg:block absolute right-[14%] top-0 transition-transform duration-300 ease-out"
        style={{
          transform: `translate3d(${parallax.x * 18}px, ${parallax.y * -12}px, 0)`,
        }}
      >
        <div className="animate-sway flex flex-col items-center" style={{ animationDelay: '1.8s' }}>
          <div className="h-44 w-px bg-gradient-to-b from-[#E6C27A]/25 to-[#E6C27A]/60" />
          <div className="h-2 w-3 rounded-t-sm border border-[#E6C27A]/50 bg-[#3B2F18]" />
          <div
            className="h-7 w-7 rounded-full border border-[#E6C27A]/40"
            style={{
              background:
                'radial-gradient(circle at 32% 28%, #8DE2B3 0%, #1F6E45 48%, #0C311E 92%)',
              boxShadow: '0 8px 24px rgba(31, 110, 69, 0.28)',
            }}
          />
        </div>
      </div>

      {/* Floating Peripheral Mini Gift Boxes */}
      <motion.div
        animate={reducedMotion ? undefined : { y: [-8, 8, -8], rotate: [-4, 3, -4] }}
        transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
        style={{
          transform: `translate3d(${parallax.x * -22}px, ${parallax.y * -14}px, 0)`,
        }}
        className="hidden lg:flex absolute bottom-[18%] left-[7%] opacity-65"
      >
        <MiniGiftIllustration variant="emerald" />
      </motion.div>

      <motion.div
        animate={reducedMotion ? undefined : { y: [8, -8, 8], rotate: [5, -2, 5] }}
        transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut', delay: 1.1 }}
        style={{
          transform: `translate3d(${parallax.x * 20}px, ${parallax.y * 14}px, 0)`,
        }}
        className="hidden lg:flex absolute bottom-[22%] right-[8%] opacity-60"
      >
        <MiniGiftIllustration variant="burgundy" />
      </motion.div>
    </div>
  );
}

function MiniGiftIllustration({ variant }: { variant: 'emerald' | 'burgundy' }) {
  const boxFill = variant === 'emerald' ? '#163D2B' : '#6A1220';
  const lidFill = variant === 'emerald' ? '#1E523A' : '#851829';

  return (
    <svg width="64" height="68" viewBox="0 0 64 68" fill="none">
      <rect x="8" y="24" width="48" height="38" rx="4" fill={boxFill} stroke="#E6C27A" strokeOpacity="0.45" />
      <rect x="5" y="16" width="54" height="11" rx="3" fill={lidFill} stroke="#E6C27A" strokeOpacity="0.6" />
      <rect x="28" y="16" width="8" height="46" fill="#D4AF37" fillOpacity="0.85" />
      <rect x="8" y="38" width="48" height="6" fill="#D4AF37" fillOpacity="0.65" />
      <path d="M32 16 C22 4, 12 10, 22 16 Z" fill="#E6C27A" />
      <path d="M32 16 C42 4, 52 10, 42 16 Z" fill="#E6C27A" />
    </svg>
  );
}
