import React, {useEffect, useRef, useState} from 'react';
import {createPortal} from 'react-dom';
import type {Language} from '../types/siku';

const COPY: Record<Language, {open: string; hold: string; wish: string; again: string; close: string}> = {
  fr: {open: 'Ouvrir ma surprise', hold: 'Fais un vœu, puis maintiens pour souffler', wish: 'Joyeux anniversaire', again: 'Revivre le moment', close: 'Fermer'},
  en: {open: 'Open my surprise', hold: 'Make a wish, then hold to blow', wish: 'Happy birthday', again: 'Play it again', close: 'Close'},
  sw: {open: 'Fungua zawadi yangu', hold: 'Omba kitu, kisha shikilia kupuliza', wish: 'Heri ya siku ya kuzaliwa', again: 'Rudia tena', close: 'Funga'},
};

const COLORS = ['#FFC857', '#FF6B8B', '#8F7BFF', '#3DDCC8', '#FFF1D0'];
const HOLD_MS = 1300;
const CANDLES = [112, 136, 160, 184, 208];

const CSS = `
.bd-stage{background:radial-gradient(120% 90% at 50% 100%,#3a1f5c 0%,#160f33 45%,#070614 100%);animation:bd-fade .5s ease both}
.bd-cake{animation:bd-rise .9s cubic-bezier(.2,1.4,.35,1) both}
.bd-flame{transform-box:fill-box;transform-origin:50% 100%;animation:bd-flicker .9s ease-in-out infinite alternate}
.bd-name{animation:bd-rise 1s cubic-bezier(.2,1.2,.35,1) both}
@keyframes bd-fade{from{opacity:0}}
@keyframes bd-rise{from{opacity:0;transform:translateY(60px) scale(.85)}}
@keyframes bd-flicker{from{transform:scale(1,.94) skewX(-3deg)}to{transform:scale(.94,1.1) skewX(3deg)}}
@media (prefers-reduced-motion:reduce){.bd-stage,.bd-cake,.bd-flame,.bd-name{animation:none}}
`;

interface Dot {x: number; y: number; vx: number; vy: number; life: number; color: string; size: number; tx?: number; ty?: number}

/** Rockets, layered bursts, then sparks that gather to spell the first name. */
const Sky: React.FC<{word: string}> = ({word}) => {
  const ref = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const w = window.innerWidth;
    const h = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.scale(dpr, dpr);

    // Sample the pixels of the name to get the target points
    const mask = document.createElement('canvas');
    mask.width = w;
    mask.height = h;
    const m = mask.getContext('2d')!;
    const size = Math.min(110, (w * 0.86) / Math.max(word.length * 0.66, 1));
    m.font = `800 ${size}px sans-serif`;
    m.textAlign = 'center';
    m.fillText(word, w / 2, h * 0.24);
    const data = m.getImageData(0, 0, w, h).data;
    const targets: [number, number][] = [];
    const gap = Math.max(3, Math.round(size / 22));
    for (let y = 0; y < h; y += gap)
      for (let x = 0; x < w; x += gap) if (data[(y * w + x) * 4 + 3] > 128) targets.push([x, y]);

    let rockets: Dot[] = [];
    let sparks: Dot[] = [];
    let letters: Dot[] = [];
    let raf = 0;
    let launched = 0;
    let spelled = false;
    const start = performance.now();
    let last = start;

    const burst = (x: number, y: number, color: string) => {
      for (let i = 0; i < 110; i++) {
        const a = Math.random() * Math.PI * 2;
        const v = i < 70 ? 5 + Math.random() * 0.8 : Math.random() * 3.5;
        sparks.push({x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, color: i < 70 ? color : '#FFF1D0', size: 1.6 + Math.random()});
      }
      navigator.vibrate?.(25);
    };

    const dot = (d: Dot, alpha: number) => {
      ctx.globalAlpha = Math.max(alpha, 0);
      ctx.fillStyle = d.color;
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.size, 0, Math.PI * 2);
      ctx.fill();
    };

    const frame = (now: number) => {
      const step = Math.min((now - last) / 16.67, 3);
      last = now;
      const t = now - start;

      // Fade the previous frame instead of clearing it: this draws the light trails
      ctx.globalCompositeOperation = 'destination-out';
      ctx.globalAlpha = 1;
      ctx.fillStyle = `rgba(0,0,0,${1 - Math.pow(0.76, step)})`;
      ctx.fillRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'lighter';

      // A rocket every 420 ms at first, then a calmer rhythm
      const due = t < 3000 ? Math.floor(t / 420) + 1 : 8 + Math.floor((t - 3000) / 1300);
      while (launched < due && t < 12000) {
        const apex = h * (0.14 + Math.random() * 0.28);
        rockets.push({x: w * (0.12 + Math.random() * 0.76), y: h, vx: 0, vy: -Math.sqrt(2 * 0.22 * (h - apex)), life: 1, color: COLORS[launched % COLORS.length], size: 2.4});
        launched++;
      }
      rockets = rockets.filter((r) => {
        r.y += r.vy * step;
        r.vy += 0.22 * step;
        dot(r, 1);
        if (r.vy < -1) return true;
        burst(r.x, r.y, r.color);
        return false;
      });

      sparks = sparks.filter((s) => {
        const drag = Math.pow(0.955, step);
        s.vx *= drag;
        s.vy = s.vy * drag + 0.06 * step;
        s.x += s.vx * step;
        s.y += s.vy * step;
        s.life -= 0.013 * step;
        // Twinkle as the spark dies
        dot(s, s.life < 0.35 && Math.random() < 0.4 ? 0 : s.life);
        return s.life > 0;
      });

      if (!spelled && t > 3200) {
        spelled = true;
        letters = targets.map(([tx, ty], i) => ({x: w / 2, y: h * 0.62, vx: (Math.random() - 0.5) * 22, vy: (Math.random() - 0.7) * 22, life: 1, color: COLORS[i % 2 ? 0 : 4], size: gap * 0.42, tx, ty}));
      }
      for (const p of letters) {
        // Spring toward the target position
        p.vx = (p.vx + (p.tx! - p.x) * 0.018 * step) * Math.pow(0.88, step);
        p.vy = (p.vy + (p.ty! - p.y) * 0.018 * step) * Math.pow(0.88, step);
        p.x += p.vx * step;
        p.y += p.vy * step;
        dot(p, 0.55 + Math.random() * 0.25);
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [word]);

  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full" />;
};

const Stage: React.FC<{language: Language; name: string; onClose: () => void}> = ({language, name, onClose}) => {
  const copy = COPY[language];
  const [power, setPower] = useState(0);
  const [blown, setBlown] = useState(false);
  const [run, setRun] = useState(0);
  const timer = useRef(0);
  const first = name.trim().split(/\s+/)[0] ?? '';
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const stop = () => {
    window.clearInterval(timer.current);
    setPower(0);
  };
  const blow = () => {
    stop();
    setBlown(true);
  };
  const hold = () => {
    const start = performance.now();
    window.clearInterval(timer.current);
    timer.current = window.setInterval(() => {
      const p = (performance.now() - start) / HOLD_MS;
      if (p >= 1) blow();
      else setPower(p);
    }, 30);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.clearInterval(timer.current);
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  return (
    <div role="dialog" aria-modal="true" aria-label={`${copy.wish} ${name}`} className="bd-stage fixed inset-0 z-[60] flex flex-col items-center justify-end overflow-hidden px-6 pb-10 text-center text-white">
      <button type="button" onClick={onClose} className="absolute top-4 right-4 z-10 min-h-[44px] rounded-full bg-white/10 px-4 text-sm">
        {copy.close}
      </button>
      {blown && <Sky key={run} word={first} />}
      {blown && calm && <p className="bd-name absolute top-1/4 text-5xl font-extrabold">{first}</p>}

      <svg viewBox="0 0 320 250" className="bd-cake relative w-full max-w-[340px]" aria-hidden="true">
        <ellipse cx="160" cy="232" rx="140" ry="13" fill="#fff" opacity=".14" />
        {CANDLES.map((x, i) => (
          <g key={x}>
            <rect x={x - 4} y="70" width="8" height="42" rx="3" fill={COLORS[i % 4]} />
            {blown ? (
              <path d={`M${x} 66c-8-10 8-16 0-28`} stroke="#fff" strokeWidth="2" fill="none" opacity=".35" />
            ) : (
              <g transform={`translate(${x} 68) skewX(${power * 40}) scale(${1 - power * 0.5})`}>
                <circle cy="-12" r="22" fill="#FFC857" opacity=".16" />
                <g className="bd-flame" style={{animationDelay: `${i * -0.23}s`}}>
                  <path d="M0-30C7-19 9-12 9-8a9 9 0 0 1-18 0c0-4 2-11 9-22Z" fill="#FFB13B" />
                  <path d="M0-15c3 5 4 7 4 9a4 4 0 0 1-8 0c0-2 1-4 4-9Z" fill="#FFF3C4" />
                </g>
              </g>
            )}
          </g>
        ))}
        <rect x="84" y="108" width="152" height="54" rx="12" fill="#FF8FA8" />
        <rect x="52" y="160" width="216" height="70" rx="14" fill="#E8557A" />
        <path d="M84 120c0-16 152-16 152 0v8c-12 16-24-6-38 4s-24 12-38 0-26 8-38 2-26-12-38-2Z" fill="#FFF1D0" />
        <path d="M52 172c0-18 216-18 216 0v8c-18 20-34-6-54 6s-34 12-54 0-36 10-54 2-38-14-54-2Z" fill="#FFF1D0" />
        {[78, 119, 160, 201, 242].map((x, i) => (
          <circle key={x} cx={x} cy="210" r="6" fill={COLORS[(i + 2) % 4]} />
        ))}
      </svg>

      <div className="relative mt-6 min-h-[120px]">
        {blown ? (
          <div className="bd-name space-y-3">
            <p className="font-display text-3xl font-semibold">{copy.wish}</p>
            <p className="text-lg text-white/75">{name}</p>
            <button type="button" onClick={() => { setBlown(false); setRun((r) => r + 1); }} className="min-h-[44px] rounded-full bg-white/10 px-5 text-sm">
              {copy.again}
            </button>
          </div>
        ) : (
          <button
            type="button"
            autoFocus
            onPointerDown={hold}
            onPointerUp={stop}
            onPointerLeave={stop}
            onPointerCancel={stop}
            onContextMenu={(e) => e.preventDefault()}
            onClick={(e) => e.detail === 0 && blow()}
            className="relative min-h-[56px] touch-none select-none overflow-hidden rounded-full bg-white/10 px-7 py-3 text-sm font-semibold"
          >
            <span className="absolute inset-y-0 left-0 bg-[#E8557A]" style={{width: `${power * 100}%`}} />
            <span className="relative">{copy.hold}</span>
          </button>
        )}
      </div>
    </div>
  );
};

export const BirthdayCelebration: React.FC<{language: Language; name: string}> = ({language, name}) => {
  const [open, setOpen] = useState(false);
  const close = React.useCallback(() => setOpen(false), []);

  return (
    <>
      <style>{CSS}</style>
      <button type="button" onClick={() => setOpen(true)} className="siku-btn-primary min-h-[52px] rounded-2xl px-7 py-3 text-base font-semibold">
        {COPY[language].open}
      </button>
      {/* Portal: a glass parent would otherwise clip the full-screen stage */}
      {open && createPortal(<Stage language={language} name={name} onClose={close} />, document.body)}
    </>
  );
};
