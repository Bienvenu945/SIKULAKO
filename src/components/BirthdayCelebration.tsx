import React, {useEffect, useRef, useState} from 'react';
import type {Language} from '../types/siku';

const COPY: Record<Language, {blow: string; relight: string; done: string}> = {
  fr: {blow: 'Souffler la bougie', relight: 'Rallumer la bougie', done: 'Que ton vœu se réalise.'},
  en: {blow: 'Blow out the candle', relight: 'Light it again', done: 'May your wish come true.'},
  sw: {blow: 'Zima mshumaa', relight: 'Washa tena', done: 'Matakwa yako yatimie.'},
};

// Warm festive hues, saturated enough to stay visible on light and dark themes
const COLORS = ['#F5A524', '#FF6B6B', '#E8488A', '#7C6CF2', '#2BB8A3'];

const CANDLE_CSS = `
.sl-flame{transform-origin:40px 48px;animation:sl-flicker 1.6s ease-in-out infinite}
.sl-smoke{stroke-dasharray:70;animation:sl-smoke 2.2s ease-out forwards}
@keyframes sl-flicker{0%,100%{transform:scale(1) rotate(-1deg)}30%{transform:scale(.95,1.07) rotate(2deg)}65%{transform:scale(1.04,.96) rotate(-2deg)}}
@keyframes sl-smoke{from{stroke-dashoffset:70;opacity:.9}to{stroke-dashoffset:0;opacity:0}}
@media (prefers-reduced-motion:reduce){.sl-flame{animation:none}.sl-smoke{display:none}}
`;

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  decay: number;
  color: string;
}

const Fireworks: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    // Five bursts: [delay in ms, horizontal position, vertical position]
    const bursts = [
      [0, 0.5, 0.28],
      [450, 0.22, 0.36],
      [800, 0.78, 0.24],
      [1350, 0.36, 0.18],
      [1750, 0.66, 0.34],
    ];
    let sparks: Spark[] = [];
    let next = 0;
    let raf = 0;
    const start = performance.now();
    let last = start;

    const frame = (now: number) => {
      // Normalised to 60 fps so 120 Hz screens play at the same speed
      const step = Math.min((now - last) / 16.67, 3);
      last = now;
      while (next < bursts.length && now - start >= bursts[next][0]) {
        const [, fx, fy] = bursts[next];
        const color = COLORS[next % COLORS.length];
        for (let i = 0; i < 70; i++) {
          const angle = (i / 70) * Math.PI * 2 + Math.random() * 0.08;
          const speed = i % 3 === 0 ? 2 + Math.random() : 4 + Math.random() * 1.5;
          sparks.push({
            x: window.innerWidth * fx,
            y: window.innerHeight * fy,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            life: 1,
            decay: 0.011 + Math.random() * 0.008,
            color,
          });
        }
        next++;
      }

      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      ctx.lineCap = 'round';
      ctx.lineWidth = 2.4;
      sparks = sparks.filter((s) => s.life > 0);
      for (const s of sparks) {
        const drag = Math.pow(0.965, step);
        s.vx *= drag;
        s.vy = s.vy * drag + 0.045 * step;
        s.x += s.vx * step;
        s.y += s.vy * step;
        s.life -= s.decay * step;
        ctx.globalAlpha = Math.max(s.life, 0);
        ctx.strokeStyle = s.color;
        ctx.beginPath();
        ctx.moveTo(s.x, s.y);
        ctx.lineTo(s.x - s.vx * 3, s.y - s.vy * 3);
        ctx.stroke();
      }

      if (next < bursts.length || sparks.length > 0) raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none fixed inset-0 z-40 h-full w-full" />
  );
};

export const BirthdayCelebration: React.FC<{language: Language}> = ({language}) => {
  const [blown, setBlown] = useState(false);
  const copy = COPY[language];

  return (
    <div className="flex flex-col items-center gap-3">
      <style>{CANDLE_CSS}</style>
      {blown && <Fireworks />}
      <svg viewBox="0 0 80 130" className="h-32 w-20" aria-hidden="true">
        {blown ? (
          <path className="sl-smoke" d="M40 46c-9-9 9-15 0-26s6-14 2-18" fill="none" stroke="var(--sl-text-muted)" strokeWidth="2" strokeLinecap="round" />
        ) : (
          <g className="sl-flame">
            <circle cx="40" cy="30" r="24" fill="#F5A524" opacity="0.18" />
            <path d="M40 8c10 14 13 21 13 28a13 13 0 0 1-26 0c0-7 3-14 13-28Z" fill="#F5A524" />
            <path d="M40 26c5 7 6 10 6 14a6 6 0 0 1-12 0c0-4 1-7 6-14Z" fill="#FFE7A8" />
          </g>
        )}
        <path d="M40 46v10" stroke="var(--sl-text)" strokeWidth="2" strokeLinecap="round" />
        <rect x="29" y="55" width="22" height="72" rx="5" fill="#E8488A" />
        <path d="M29 74l22-11M29 96l22-11M29 118l22-11" stroke="#FFF4E0" strokeWidth="6" />
      </svg>
      <p role="status" className="font-display min-h-[28px] text-lg text-[var(--sl-text)]">
        {blown ? copy.done : ''}
      </p>
      <button
        type="button"
        onClick={() => setBlown((b) => !b)}
        className="siku-btn-primary min-h-[48px] rounded-2xl px-6 py-3 text-sm font-semibold"
      >
        {blown ? copy.relight : copy.blow}
      </button>
    </div>
  );
};
