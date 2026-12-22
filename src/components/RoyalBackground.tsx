import React, { useEffect, useRef } from 'react';
import { RoyalOrnament } from './RoyalOrnament';

interface DustMote {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  alpha: number;
  phase: number;
  hue: 'gold' | 'maroon';
}

interface FloatingStar {
  x: number;
  y: number;
  size: number;
  vx: number;
  vy: number;
  angle: number;
  spin: number;
  alpha: number;
  phase: number;
  hue: 'gold' | 'maroon';
}

function drawEightPointStar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  rotation: number,
  strokeStyle: string,
  fillStyle: string
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);

  // Classic Malay interlocking 8-point star (two overlapping squares)
  const half = radius * 0.72;
  ctx.lineWidth = 1;
  ctx.strokeStyle = strokeStyle;
  ctx.fillStyle = fillStyle;

  ctx.beginPath();
  ctx.rect(-half, -half, half * 2, half * 2);
  ctx.fill();
  ctx.stroke();

  ctx.rotate(Math.PI / 4);
  ctx.beginPath();
  ctx.rect(-half, -half, half * 2, half * 2);
  ctx.fill();
  ctx.stroke();

  // Inner circle jewel
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.22, 0, Math.PI * 2);
  ctx.stroke();

  ctx.restore();
}

/**
 * Animated Malay royal manuscript background:
 * - Breathing warm gold & royal maroon aura washes
 * - Slowly rotating geometric rosettes (bunga pecah dua belas)
 * - Canvas with flowing silk-like golden waves, drifting 8-point stars,
 *   luminous gold-leaf motes, and subtle pointer parallax.
 */
export const RoyalBackground: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    let animId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const pointer = { x: width * 0.5, y: height * 0.5, targetX: width * 0.5, targetY: height * 0.5 };

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const handleMove = (e: PointerEvent) => {
      pointer.targetX = e.clientX;
      pointer.targetY = e.clientY;
    };
    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', handleMove, { passive: true });

    // Shimmering gold-leaf & subtle maroon dust particles
    const moteCount = Math.min(58, Math.max(28, Math.floor((width * height) / 28000)));
    const motes: DustMote[] = Array.from({ length: moteCount }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 1.6 + Math.random() * 3.2,
      vx: (Math.random() - 0.5) * 0.38,
      vy: -0.25 - Math.random() * 0.5,
      alpha: 0.22 + Math.random() * 0.36,
      phase: Math.random() * Math.PI * 2,
      hue: i % 5 === 0 ? 'maroon' : 'gold',
    }));

    // Floating geometric 8-point Malay stars
    const starCount = Math.min(16, Math.max(8, Math.floor(width / 110)));
    const stars: FloatingStar[] = Array.from({ length: starCount }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      size: 11 + Math.random() * 18,
      vx: (Math.random() - 0.5) * 0.28,
      vy: -0.18 - Math.random() * 0.3,
      angle: Math.random() * Math.PI * 2,
      spin: (Math.random() < 0.5 ? -1 : 1) * (0.002 + Math.random() * 0.004),
      alpha: 0.14 + Math.random() * 0.16,
      phase: Math.random() * Math.PI * 2,
      hue: i % 3 === 0 ? 'maroon' : 'gold',
    }));

    const drawWaves = (t: number, px: number, py: number) => {
      const waveConfigs = [
        { yRatio: 0.22, amp: 24, freq: 0.0032, speed: 0.00055, color: 'rgba(168, 123, 34, 0.16)', lw: 1.2 },
        { yRatio: 0.26, amp: 18, freq: 0.0041, speed: -0.00042, color: 'rgba(106, 27, 41, 0.1)', lw: 0.9 },
        { yRatio: 0.56, amp: 28, freq: 0.0026, speed: 0.00046, color: 'rgba(168, 123, 34, 0.14)', lw: 1.1 },
        { yRatio: 0.8, amp: 26, freq: 0.0035, speed: -0.00052, color: 'rgba(168, 123, 34, 0.16)', lw: 1.25 },
        { yRatio: 0.84, amp: 20, freq: 0.0045, speed: 0.00038, color: 'rgba(106, 27, 41, 0.11)', lw: 0.95 },
      ];

      for (const w of waveConfigs) {
        const baseY = height * w.yRatio + py * 12;
        ctx.beginPath();
        ctx.lineWidth = w.lw;
        ctx.strokeStyle = w.color;
        for (let x = -20; x <= width + 20; x += 24) {
          const y =
            baseY +
            Math.sin(x * w.freq + t * w.speed + px * 0.9) * w.amp +
            Math.cos(x * w.freq * 0.6 - t * w.speed * 0.7) * (w.amp * 0.45);
          if (x === -20) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
    };

    const render = (t: number) => {
      // Smoothly ease pointer parallax
      pointer.x += (pointer.targetX - pointer.x) * 0.04;
      pointer.y += (pointer.targetY - pointer.y) * 0.04;
      const px = (pointer.x / Math.max(width, 1) - 0.5) * 2;
      const py = (pointer.y / Math.max(height, 1) - 0.5) * 2;

      ctx.clearRect(0, 0, width, height);

      // 1. Flowing gilded songket waves
      drawWaves(t, px, py);

      // 2. Drifting rotating 8-point Malay stars
      for (const s of stars) {
        s.x += s.vx + Math.sin(t * 0.0007 + s.phase) * 0.25;
        s.y += s.vy;
        s.angle += s.spin;

        if (s.y < -40) {
          s.y = height + 40;
          s.x = Math.random() * width;
        }
        if (s.x < -40) s.x = width + 40;
        if (s.x > width + 40) s.x = -40;

        const twinkle = 0.75 + 0.25 * Math.sin(t * 0.0014 + s.phase);
        const a = s.alpha * twinkle;
        const stroke =
          s.hue === 'gold'
            ? `rgba(168, 123, 34, ${(a * 1.15).toFixed(3)})`
            : `rgba(106, 27, 41, ${(a * 1.05).toFixed(3)})`;
        const fill =
          s.hue === 'gold'
            ? `rgba(201, 156, 66, ${(a * 0.2).toFixed(3)})`
            : `rgba(106, 27, 41, ${(a * 0.12).toFixed(3)})`;

        drawEightPointStar(ctx, s.x + px * 10, s.y + py * 10, s.size, s.angle, stroke, fill);
      }

      // 3. Shimmering gold-leaf dust motes with gentle halo
      for (const m of motes) {
        m.x += m.vx + Math.sin(t * 0.0009 + m.phase) * 0.22;
        m.y += m.vy;

        if (m.y < -16) {
          m.y = height + 16;
          m.x = Math.random() * width;
        }
        if (m.x < -16) m.x = width + 16;
        if (m.x > width + 16) m.x = -16;

        const twinkle = 0.6 + 0.4 * Math.sin(t * 0.0024 + m.phase);
        const alpha = m.alpha * twinkle;
        const drawX = m.x + px * 6;
        const drawY = m.y + py * 6;

        // Soft outer glow
        ctx.beginPath();
        ctx.arc(drawX, drawY, m.r * 2.4, 0, Math.PI * 2);
        ctx.fillStyle =
          m.hue === 'gold'
            ? `rgba(201, 156, 66, ${(alpha * 0.22).toFixed(3)})`
            : `rgba(106, 27, 41, ${(alpha * 0.14).toFixed(3)})`;
        ctx.fill();

        // Crisp core speck
        ctx.beginPath();
        ctx.arc(drawX, drawY, m.r, 0, Math.PI * 2);
        ctx.fillStyle =
          m.hue === 'gold'
            ? `rgba(168, 123, 34, ${alpha.toFixed(3)})`
            : `rgba(106, 27, 41, ${(alpha * 0.72).toFixed(3)})`;
        ctx.fill();
      }

      animId = window.requestAnimationFrame(render);
    };

    animId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', handleMove);
    };
  }, []);

  return (
    <div
      className="fixed inset-0 z-0 overflow-hidden pointer-events-none select-none"
      aria-hidden="true"
    >
      {/* Drifting breathing warm gold & royal maroon ambient auras */}
      <div
        className="absolute -top-24 -left-24 w-[520px] h-[520px] rounded-full animate-aura-drift"
        style={{
          background:
            'radial-gradient(circle, rgba(196, 150, 58, 0.16) 0%, rgba(196, 150, 58, 0.04) 45%, transparent 72%)',
        }}
      />
      <div
        className="absolute -bottom-32 -right-20 w-[600px] h-[600px] rounded-full animate-aura-drift-alt"
        style={{
          background:
            'radial-gradient(circle, rgba(106, 27, 41, 0.13) 0%, rgba(106, 27, 41, 0.03) 48%, transparent 74%)',
        }}
      />
      <div
        className="hidden md:block absolute top-[38%] left-[42%] w-[420px] h-[420px] rounded-full animate-aura-drift"
        style={{
          animationDelay: '-6s',
          background:
            'radial-gradient(circle, rgba(168, 123, 34, 0.1) 0%, transparent 70%)',
        }}
      />

      {/* Slowly rotating geometric rosette — top right */}
      <div className="absolute -top-28 -right-28 opacity-[0.19] animate-royal-spin">
        <RoyalOrnament size={420} strokeColor="#A87B22" />
      </div>

      {/* Counter-rotating geometric rosette — bottom left */}
      <div className="absolute -bottom-36 -left-32 opacity-[0.16] animate-royal-spin-reverse">
        <RoyalOrnament size={460} strokeColor="#6A1B29" />
      </div>

      {/* Floating drifting medallion — mid left */}
      <div className="hidden lg:block absolute top-[44%] -left-12 opacity-[0.14] animate-drift-float">
        <RoyalOrnament size={190} strokeColor="#A87B22" />
      </div>

      {/* Floating drifting medallion — mid right */}
      <div
        className="hidden lg:block absolute top-[24%] right-8 opacity-[0.12] animate-drift-float"
        style={{ animationDelay: '-7s' }}
      >
        <RoyalOrnament size={130} strokeColor="#6A1B29" />
      </div>

      {/* Flowing gilded songket waves, 8-point Malay stars & shimmering dust motes */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />
    </div>
  );
};
