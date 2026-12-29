import React, { useEffect, useRef } from 'react';
import { PreviewType } from '../../types/experiment';

interface Props {
  previewType: PreviewType;
  accentColor: string;
  isHovered: boolean;
}

export const CardMicroPreview: React.FC<Props> = ({ previewType, accentColor, isHovered }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const hoverRef = useRef(isHovered);
  hoverRef.current = isHovered;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let frameId: number;
    let t = 0;

    // Set high DPR resolution
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);

    const w = rect.width;
    const h = rect.height;

    // Helper particle state for physics loops
    const particles = Array.from({ length: 12 }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: (Math.random() - 0.5) * 1.2,
      vy: (Math.random() - 0.5) * 1.2,
      r: Math.random() * 3 + 2,
    }));

    const render = () => {
      ctx.clearRect(0, 0, w, h);
      const speedMultiplier = hoverRef.current ? 2.2 : 1.0;
      t += 0.03 * speedMultiplier;

      switch (previewType) {
        case 'canvas-particles': {
          // Bioluminescent ocean swimming dots with caustics and rising bubbles
          const waveY = h * 0.4 + Math.sin(t * 0.8) * 6;
          ctx.strokeStyle = `${accentColor}55`;
          ctx.lineWidth = 2;
          ctx.beginPath();
          for (let x = 0; x < w; x += 5) {
            const y = waveY + Math.sin(x * 0.04 + t) * 8;
            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();

          particles.forEach((p) => {
            p.x += p.vx * speedMultiplier;
            p.y -= Math.abs(p.vy) * speedMultiplier;
            if (p.x < 0 || p.x > w) p.vx *= -1;
            if (p.y < 0) p.y = h;

            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.fillStyle = accentColor;
            ctx.globalAlpha = hoverRef.current ? 0.9 : 0.6;
            ctx.shadowBlur = hoverRef.current ? 14 : 6;
            ctx.shadowColor = accentColor;
            ctx.fill();
            ctx.shadowBlur = 0;
          });
          break;
        }

        case 'log-scale': {
          // Pulsing scale rings
          const cx = w / 2;
          const cy = h / 2;
          ctx.strokeStyle = accentColor;
          ctx.lineWidth = 2;
          for (let i = 1; i <= 4; i++) {
            const r = ((t * 20 * i) % 70) + 10;
            ctx.beginPath();
            ctx.arc(cx, cy, r, 0, Math.PI * 2);
            ctx.globalAlpha = Math.max(0, 1 - r / 80) * 0.7;
            ctx.stroke();
          }
          break;
        }

        case 'orbit-physics': {
          // Orbiting planets
          const cx = w / 2;
          const cy = h / 2;
          ctx.strokeStyle = `${accentColor}44`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(cx, cy, 35, 0, Math.PI * 2);
          ctx.stroke();

          // Center sun
          ctx.beginPath();
          ctx.arc(cx, cy, 8, 0, Math.PI * 2);
          ctx.fillStyle = accentColor;
          ctx.fill();

          // Orbiting moon
          const ox = cx + Math.cos(t) * 35;
          const oy = cy + Math.sin(t) * 35;
          ctx.beginPath();
          ctx.arc(ox, oy, 4, 0, Math.PI * 2);
          ctx.fillStyle = '#FFFFFF';
          ctx.fill();
          break;
        }

        case 'circle-precision': {
          // Drawing shape trace loop
          const cx = w / 2;
          const cy = h / 2;
          const r = 30;
          ctx.strokeStyle = accentColor;
          ctx.lineWidth = 3;
          ctx.beginPath();
          const drawProgress = (t % (Math.PI * 2)) / (Math.PI * 2);
          ctx.arc(cx, cy, r, 0, drawProgress * Math.PI * 2);
          ctx.stroke();
          break;
        }

        case 'planet-3d': {
          // Rotating wireframe sphere preview
          const cx = w / 2;
          const cy = h / 2;
          const r = 32;
          ctx.strokeStyle = accentColor;
          ctx.lineWidth = 1.5;
          ctx.globalAlpha = 0.8;
          ctx.beginPath();
          ctx.arc(cx, cy, r, 0, Math.PI * 2);
          ctx.stroke();

          // Horizontal latitude rings
          ctx.beginPath();
          ctx.ellipse(cx, cy, r, r * Math.abs(Math.sin(t * 0.5)), 0, 0, Math.PI * 2);
          ctx.stroke();
          break;
        }

        case 'audio-spectrum': {
          // Equalizer frequency bars
          const barWidth = 6;
          const numBars = 8;
          const totalW = numBars * (barWidth + 4);
          const startX = (w - totalW) / 2;

          for (let i = 0; i < numBars; i++) {
            const barH = Math.abs(Math.sin(t + i * 0.8)) * 40 + 10;
            const x = startX + i * (barWidth + 4);
            const y = h / 2 + 20 - barH;

            ctx.fillStyle = accentColor;
            ctx.globalAlpha = 0.85;
            ctx.beginPath();
            ctx.roundRect(x, y, barWidth, barH, 3);
            ctx.fill();
          }
          break;
        }

        case 'math-graph': {
          // Animated coordinate plane with plotting curves and grid
          const cx = w / 2;
          const cy = h / 2;

          // Draw axes
          ctx.strokeStyle = `${accentColor}33`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(0, cy);
          ctx.lineTo(w, cy);
          ctx.moveTo(cx, 0);
          ctx.lineTo(cx, h);
          ctx.stroke();

          // Grid ticks
          for (let gx = cx - 40; gx > 0; gx -= 20) {
            ctx.moveTo(gx, cy - 3);
            ctx.lineTo(gx, cy + 3);
          }
          for (let gx = cx + 40; gx < w; gx += 20) {
            ctx.moveTo(gx, cy - 3);
            ctx.lineTo(gx, cy + 3);
          }
          ctx.stroke();

          // Animated Curves
          ctx.strokeStyle = accentColor;
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          for (let x = 0; x < w; x += 2) {
            const wx = (x - cx) / 20;
            const wy = Math.sin(wx + t * 0.8) * Math.cos(wx * 0.5);
            const y = cy - wy * 24;
            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();

          // Tracing coordinate dot
          const traceX = cx + Math.sin(t * 0.6) * 45;
          const traceWX = (traceX - cx) / 20;
          const traceWY = Math.sin(traceWX + t * 0.8) * Math.cos(traceWX * 0.5);
          const traceY = cy - traceWY * 24;

          ctx.beginPath();
          ctx.arc(traceX, traceY, 4, 0, Math.PI * 2);
          ctx.fillStyle = '#FFFFFF';
          ctx.fill();
          ctx.strokeStyle = accentColor;
          ctx.lineWidth = 1.5;
          ctx.stroke();
          break;
        }

        default: {
          // Fallback smooth sine wave
          ctx.strokeStyle = accentColor;
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          for (let x = 0; x < w; x += 3) {
            const y = h / 2 + Math.sin(x * 0.05 + t) * 15;
            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
          break;
        }
      }

      ctx.globalAlpha = 1;
      frameId = requestAnimationFrame(render);
    };

    frameId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(frameId);
    };
  }, [previewType, accentColor]);

  return (
    <canvas
      ref={canvasRef}
      className="w-full h-full object-cover pointer-events-none rounded-xl"
    />
  );
};
