import React, {useEffect, useRef} from 'react';

interface ConfettiCanvasProps {
  active: boolean;
  triggerKey?: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rotation: number;
  rotationSpeed: number;
  color: string;
  alpha: number;
  shape: 'rect' | 'diamond';
}

// Restrained metallic Midnight × Titanium Silver × Soft Champagne palette
const COLORS = ['#F2F5F8', '#D9E0E7', '#A9B5C2', '#E8DEC8', '#6B92BF', '#CBD5E1'];

export const ConfettiCanvas: React.FC<ConfettiCanvasProps> = ({active, triggerKey = 0}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!active) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const count = Math.min(110, Math.floor(window.innerWidth / 12));
    const particles: Particle[] = Array.from({length: count}, (_, i) => {
      const fromLeft = i % 2 === 0;
      return {
        x: fromLeft ? window.innerWidth * 0.22 : window.innerWidth * 0.78,
        y: window.innerHeight * 0.34,
        vx: (fromLeft ? 1 : -1) * (2.5 + Math.random() * 5.2) + (Math.random() - 0.5) * 3,
        vy: -(5.5 + Math.random() * 6.5),
        size: 5 + Math.random() * 6,
        rotation: Math.random() * Math.PI * 2,
        rotationSpeed: (Math.random() - 0.5) * 0.16,
        color: COLORS[i % COLORS.length],
        alpha: 0.92,
        shape: i % 3 === 0 ? 'diamond' : 'rect',
      };
    });

    const startTime = performance.now();

    const frame = (now: number) => {
      const elapsed = now - startTime;
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

      let alive = 0;
      for (const p of particles) {
        p.vy += 0.13; // gentle gravity
        p.vx *= 0.992;
        p.x += p.vx;
        p.y += p.vy;
        p.rotation += p.rotationSpeed;
        if (elapsed > 3200) {
          p.alpha = Math.max(0, p.alpha - 0.012);
        }
        if (p.alpha <= 0.01 || p.y > window.innerHeight + 30) continue;
        alive++;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;

        if (p.shape === 'diamond') {
          ctx.beginPath();
          ctx.moveTo(0, -p.size * 0.7);
          ctx.lineTo(p.size * 0.5, 0);
          ctx.lineTo(0, p.size * 0.7);
          ctx.lineTo(-p.size * 0.5, 0);
          ctx.closePath();
          ctx.fill();
        } else {
          ctx.fillRect(-p.size * 0.5, -p.size * 0.28, p.size, p.size * 0.56);
        }
        ctx.restore();
      }

      if (alive > 0 && elapsed < 7500) {
        rafId = requestAnimationFrame(frame);
      } else {
        ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      }
    };

    rafId = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [active, triggerKey]);

  if (!active) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-40"
    />
  );
};
