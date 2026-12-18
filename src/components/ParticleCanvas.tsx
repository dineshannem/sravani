import { useEffect, useRef } from 'react';

interface ParticleCanvasProps {
  particleTheme?: 'snow' | 'fireflies';
  snowIntensity?: 'normal' | 'heavy';
  mouseSparkles?: boolean;
  confettiActive?: boolean;
  fireworksActive?: boolean;
  burstKey?: number;
  zoomBurstKey?: number;
  reducedMotion?: boolean;
}

interface Snowflake {
  x: number;
  y: number;
  r: number;
  vy: number;
  vx: number;
  alpha: number;
  phase: number;
  layer: number;
}

interface SparkleParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  decay: number;
  color: string;
  rotation: number;
  vRot: number;
  shape: 'star' | 'circle' | 'confetti';
  gravity: number;
  drag: number;
}

interface FireworkRocket {
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetY: number;
  color: string;
  exploded: boolean;
}

interface BokehOrb {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  alpha: number;
  phase: number;
  color: string;
}

interface ShockwaveRing {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
  color: string;
}

const GOLD_PALETTE = ['#FFF4D8', '#E6C27A', '#D4AF37', '#F7E7CE'];
const FESTIVE_PALETTE = ['#E6C27A', '#FFF4D8', '#D4AF37', '#C8283B', '#2E8B57', '#F7E7CE'];

export function ParticleCanvas({
  particleTheme = 'snow',
  snowIntensity = 'normal',
  mouseSparkles = true,
  confettiActive = false,
  fireworksActive = false,
  burstKey = 0,
  zoomBurstKey = 0,
  reducedMotion = false,
}: ParticleCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const propsRef = useRef({
    particleTheme,
    snowIntensity,
    mouseSparkles,
    confettiActive,
    fireworksActive,
    reducedMotion,
  });
  propsRef.current = {
    particleTheme,
    snowIntensity,
    mouseSparkles,
    confettiActive,
    fireworksActive,
    reducedMotion,
  };

  const particlesRef = useRef<SparkleParticle[]>([]);
  const rocketsRef = useRef<FireworkRocket[]>([]);
  const ringsRef = useRef<ShockwaveRing[]>([]);
  const lastBurstKeyRef = useRef(burstKey);
  const lastZoomKeyRef = useRef(zoomBurstKey);

  // Trigger explosion bursts when keys increment
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const w = window.innerWidth;
    const h = window.innerHeight;

    if (burstKey > lastBurstKeyRef.current) {
      lastBurstKeyRef.current = burstKey;
      const count = reducedMotion ? 45 : 300;
      const cx = w * 0.5;
      const cy = h * 0.48;

      if (!reducedMotion) {
        ringsRef.current.push(
          { x: cx, y: cy, radius: 14, maxRadius: Math.min(w, h) * 0.48, alpha: 0.85, color: '#FFF4D8' },
          { x: cx, y: cy, radius: 6, maxRadius: Math.min(w, h) * 0.34, alpha: 0.72, color: '#E6C27A' },
        );
      }
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 3 + Math.random() * 14;
        const isConfetti = i % 3 === 0;
        particlesRef.current.push({
          x: cx + (Math.random() - 0.5) * 30,
          y: cy + (Math.random() - 0.5) * 20,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 4.5,
          size: isConfetti ? 4 + Math.random() * 5 : 2 + Math.random() * 3.5,
          alpha: 1,
          decay: isConfetti ? 0.0055 + Math.random() * 0.004 : 0.009 + Math.random() * 0.008,
          color: FESTIVE_PALETTE[Math.floor(Math.random() * FESTIVE_PALETTE.length)],
          rotation: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 0.24,
          shape: isConfetti ? 'confetti' : i % 2 === 0 ? 'star' : 'circle',
          gravity: isConfetti ? 0.14 : 0.08,
          drag: 0.985,
        });
      }
    }
  }, [burstKey, reducedMotion]);

  useEffect(() => {
    if (zoomBurstKey > lastZoomKeyRef.current) {
      lastZoomKeyRef.current = zoomBurstKey;
      const w = window.innerWidth;
      const h = window.innerHeight;
      const count = reducedMotion ? 24 : 110;
      const cx = w * 0.5;
      const cy = h * 0.58;
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 2.5 + Math.random() * 11;
        particlesRef.current.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          size: 2 + Math.random() * 3.2,
          alpha: 1,
          decay: 0.014 + Math.random() * 0.01,
          color: GOLD_PALETTE[Math.floor(Math.random() * GOLD_PALETTE.length)],
          rotation: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 0.15,
          shape: i % 2 === 0 ? 'star' : 'circle',
          gravity: 0.02,
          drag: 0.975,
        });
      }
    }
  }, [zoomBurstKey, reducedMotion]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    // Rich multi-depth snowfield (scaled safely for mobile vs desktop)
    const isMobile = width < 768;
    const maxFlakes = isMobile ? 420 : 1050;
    const snowflakes: Snowflake[] = Array.from({ length: maxFlakes }, (_, idx) => {
      const layer = idx % 3; // 0: distant micro-flakes, 1: mid, 2: near soft flakes
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        r: layer === 0 ? 0.6 + Math.random() * 0.8 : layer === 1 ? 1.1 + Math.random() * 1.3 : 1.9 + Math.random() * 1.9,
        vy: layer === 0 ? 0.28 + Math.random() * 0.35 : layer === 1 ? 0.55 + Math.random() * 0.65 : 0.95 + Math.random() * 0.9,
        vx: (Math.random() - 0.5) * 0.3,
        alpha: layer === 0 ? 0.2 + Math.random() * 0.25 : layer === 1 ? 0.38 + Math.random() * 0.3 : 0.55 + Math.random() * 0.35,
        phase: Math.random() * Math.PI * 2,
        layer,
      };
    });

    // Soft atmospheric bokeh light orbs
    const bokehOrbs: BokehOrb[] = Array.from({ length: isMobile ? 8 : 16 }, (_, idx) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 22 + Math.random() * 44,
      vx: (Math.random() - 0.5) * 0.22,
      vy: -0.15 - Math.random() * 0.25,
      alpha: 0.03 + Math.random() * 0.045,
      phase: Math.random() * Math.PI * 2,
      color: idx % 3 === 0 ? '230, 194, 122' : idx % 3 === 1 ? '185, 43, 62' : '47, 143, 91',
    }));

    let lastPointerX = -999;
    let lastPointerY = -999;

    const handlePointerMove = (e: PointerEvent) => {
      if (!propsRef.current.mouseSparkles || propsRef.current.reducedMotion) return;
      const dx = e.clientX - lastPointerX;
      const dy = e.clientY - lastPointerY;
      if (dx * dx + dy * dy < 36) return;
      lastPointerX = e.clientX;
      lastPointerY = e.clientY;

      for (let i = 0; i < 2; i++) {
        particlesRef.current.push({
          x: e.clientX + (Math.random() - 0.5) * 10,
          y: e.clientY + (Math.random() - 0.5) * 10,
          vx: (Math.random() - 0.5) * 1.2 + dx * 0.04,
          vy: -0.4 - Math.random() * 1.1 + dy * 0.04,
          size: 1.5 + Math.random() * 2.5,
          alpha: 0.95,
          decay: 0.026 + Math.random() * 0.015,
          color: GOLD_PALETTE[Math.floor(Math.random() * GOLD_PALETTE.length)],
          rotation: Math.random() * Math.PI,
          vRot: (Math.random() - 0.5) * 0.12,
          shape: i === 0 ? 'star' : 'circle',
          gravity: 0.015,
          drag: 0.97,
        });
      }
    };
    window.addEventListener('pointermove', handlePointerMove, { passive: true });

    let frameId = 0;
    let elapsed = 0;
    let fireworkCooldown = 0;
    let confettiCooldown = 0;

    const drawStar = (x: number, y: number, r: number, rot: number) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.beginPath();
      for (let i = 0; i < 4; i++) {
        const angle = (i * Math.PI) / 2;
        ctx.lineTo(Math.cos(angle) * r * 1.6, Math.sin(angle) * r * 1.6);
        const mid = angle + Math.PI / 4;
        ctx.lineTo(Math.cos(mid) * r * 0.42, Math.sin(mid) * r * 0.42);
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };

    const spawnFireworkRocket = () => {
      rocketsRef.current.push({
        x: width * (0.15 + Math.random() * 0.7),
        y: height + 10,
        vx: (Math.random() - 0.5) * 2.2,
        vy: -(8.5 + Math.random() * 4.5),
        targetY: height * (0.14 + Math.random() * 0.28),
        color: FESTIVE_PALETTE[Math.floor(Math.random() * FESTIVE_PALETTE.length)],
        exploded: false,
      });
    };

    const explodeFirework = (rx: number, ry: number, baseColor: string) => {
      ringsRef.current.push({
        x: rx,
        y: ry,
        radius: 4,
        maxRadius: 95,
        alpha: 0.55,
        color: baseColor,
      });

      const count = 78;
      for (let i = 0; i < count; i++) {
        const isInnerRing = i % 3 === 0;
        const angle = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.14;
        const speed = isInnerRing ? 1.1 + Math.random() * 2.2 : 2.2 + Math.random() * 5.6;
        particlesRef.current.push({
          x: rx,
          y: ry,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          size: isInnerRing ? 1.5 + Math.random() * 1.5 : 1.8 + Math.random() * 2.6,
          alpha: 1,
          decay: isInnerRing ? 0.015 : 0.01 + Math.random() * 0.008,
          color: i % 4 === 0 ? '#FFF4D8' : baseColor,
          rotation: 0,
          vRot: 0.09,
          shape: i % 4 === 0 ? 'star' : 'circle',
          gravity: 0.055,
          drag: 0.974,
        });
      }
    };

    const tick = () => {
      elapsed += 0.016;
      ctx.clearRect(0, 0, width, height);

      const {
        particleTheme: theme,
        snowIntensity: intensity,
        confettiActive: doConfetti,
        fireworksActive: doFireworks,
        reducedMotion: rm,
      } = propsRef.current;

      // 0. Render Ambient Bokeh Light Orbs
      if (!rm) {
        for (let i = 0; i < bokehOrbs.length; i++) {
          const b = bokehOrbs[i];
          b.x += b.vx + Math.sin(elapsed * 0.4 + b.phase) * 0.12;
          b.y += b.vy;
          if (b.y < -b.r * 2) {
            b.y = height + b.r * 2;
            b.x = Math.random() * width;
          }
          const pulseAlpha = b.alpha * (0.7 + 0.3 * Math.sin(elapsed * 1.1 + b.phase));
          const grad = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.r);
          grad.addColorStop(0, `rgba(${b.color}, ${pulseAlpha})`);
          grad.addColorStop(1, `rgba(${b.color}, 0)`);
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // 1. Render Snowfall OR Spring Twilight Fireflies
      if (theme === 'fireflies') {
        const fireflyCount = rm ? 18 : isMobile ? 36 : 64;
        for (let i = 0; i < fireflyCount; i++) {
          const f = snowflakes[i];
          if (!rm) {
            f.y -= f.vy * 0.42;
            f.x += f.vx * 1.1 + Math.sin(elapsed * 0.9 + f.phase) * 0.45;
            if (f.y < -12) {
              f.y = height + 12;
              f.x = Math.random() * width;
            }
            if (f.x > width + 12) f.x = -12;
            if (f.x < -12) f.x = width + 12;
          }
          const glowPulse = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(elapsed * 2.2 + f.phase));
          const radius = (1.6 + f.layer * 0.9) * 3.4;
          const grad = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, radius);
          const rgb = i % 3 === 0 ? '156, 232, 168' : '244, 212, 124';
          grad.addColorStop(0, `rgba(${rgb}, ${0.85 * glowPulse})`);
          grad.addColorStop(0.45, `rgba(${rgb}, ${0.28 * glowPulse})`);
          grad.addColorStop(1, `rgba(${rgb}, 0)`);
          ctx.globalAlpha = 1;
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(f.x, f.y, radius, 0, Math.PI * 2);
          ctx.fill();
        }
      } else {
        const activeFlakeCount = rm
          ? Math.floor(snowflakes.length * 0.18)
          : intensity === 'heavy'
            ? snowflakes.length
            : Math.floor(snowflakes.length * 0.72);

        ctx.fillStyle = '#F7F3EA';
        for (let i = 0; i < activeFlakeCount; i++) {
          const f = snowflakes[i];
          if (!rm) {
            f.y += f.vy * (intensity === 'heavy' ? 1.28 : 1);
            f.x += f.vx + Math.sin(elapsed * 0.8 + f.phase) * (0.18 + f.layer * 0.12);
            if (f.y > height + 6) {
              f.y = -6;
              f.x = Math.random() * width;
            }
            if (f.x > width + 6) f.x = -6;
            if (f.x < -6) f.x = width + 6;
          }
          ctx.globalAlpha = f.alpha;
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // 2. Ambient Celebration Confetti
      if (doConfetti && !rm) {
        confettiCooldown += 1;
        if (confettiCooldown % 4 === 0 && particlesRef.current.length < 480) {
          particlesRef.current.push({
            x: Math.random() * width,
            y: -12,
            vx: (Math.random() - 0.5) * 1.8,
            vy: 1.8 + Math.random() * 2.2,
            size: 4 + Math.random() * 4.5,
            alpha: 0.92,
            decay: 0.0028,
            color: FESTIVE_PALETTE[Math.floor(Math.random() * FESTIVE_PALETTE.length)],
            rotation: Math.random() * Math.PI * 2,
            vRot: (Math.random() - 0.5) * 0.14,
            shape: 'confetti',
            gravity: 0.025,
            drag: 0.995,
          });
        }
      }

      // 3. Fireworks Rockets
      if (doFireworks && !rm) {
        fireworkCooldown += 1;
        if (fireworkCooldown > 48) {
          fireworkCooldown = 0;
          spawnFireworkRocket();
        }
      }

      for (let i = rocketsRef.current.length - 1; i >= 0; i--) {
        const r = rocketsRef.current[i];
        r.x += r.vx;
        r.y += r.vy;
        r.vy *= 0.988;

        ctx.globalAlpha = 0.95;
        ctx.fillStyle = '#FFF4D8';
        ctx.beginPath();
        ctx.arc(r.x, r.y, 2.2, 0, Math.PI * 2);
        ctx.fill();

        if (r.y <= r.targetY || r.vy > -1.4) {
          explodeFirework(r.x, r.y, r.color);
          rocketsRef.current.splice(i, 1);
        }
      }

      // 4. Expanding Golden Shockwave Rings
      for (let i = ringsRef.current.length - 1; i >= 0; i--) {
        const ring = ringsRef.current[i];
        ring.radius += (ring.maxRadius - ring.radius) * 0.11 + 2.4;
        ring.alpha *= 0.935;
        if (ring.alpha <= 0.02 || ring.radius >= ring.maxRadius) {
          ringsRef.current.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = ring.alpha;
        ctx.strokeStyle = ring.color;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(ring.x, ring.y, ring.radius, 0, Math.PI * 2);
        ctx.stroke();
      }

      // 5. Sparkles, Stars & Confetti Particles
      for (let i = particlesRef.current.length - 1; i >= 0; i--) {
        const p = particlesRef.current[i];
        p.vx *= p.drag;
        p.vy = p.vy * p.drag + p.gravity;
        p.x += p.vx;
        p.y += p.vy;
        p.rotation += p.vRot;
        p.alpha -= p.decay;

        if (p.alpha <= 0.02 || p.y > height + 30) {
          particlesRef.current.splice(i, 1);
          continue;
        }

        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.fillStyle = p.color;

        if (p.shape === 'confetti') {
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rotation);
          ctx.scale(1, Math.cos(p.rotation * 1.4));
          ctx.fillRect(-p.size * 0.5, -p.size * 0.28, p.size, p.size * 0.56);
          ctx.restore();
        } else if (p.shape === 'star') {
          drawStar(p.x, p.y, p.size, p.rotation);
        } else {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      ctx.globalAlpha = 1;
      frameId = window.requestAnimationFrame(tick);
    };

    frameId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(frameId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', handlePointerMove);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-20"
    />
  );
}
