import React, { useEffect, useRef } from 'react';
import { useAppStore } from '../../state/useAppStore';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  baseAlpha: number;
  color: string;
}

interface Shockwave {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
}

const PALETTE = [
  '10, 132, 255',  // Blue
  '191, 90, 242',  // Purple
  '100, 210, 255', // Cyan
  '48, 209, 88',   // Green
  '255, 214, 10',  // Yellow
  '255, 55, 95',   // Pink
];

export const AmbientBackground: React.FC = () => {
  const { reducedMotion, theme } = useAppStore();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mouseRef = useRef({ x: -1000, y: -1000, vx: 0, vy: 0, lastX: -1000, lastY: -1000 });
  const shockwavesRef = useRef<Shockwave[]>([]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    const handleMouseMove = (e: MouseEvent) => {
      const vx = e.clientX - mouseRef.current.lastX;
      const vy = e.clientY - mouseRef.current.lastY;
      mouseRef.current = {
        x: e.clientX,
        y: e.clientY,
        vx: vx * 0.2,
        vy: vy * 0.2,
        lastX: e.clientX,
        lastY: e.clientY,
      };
    };

    const handleClick = (e: MouseEvent) => {
      // Add shockwave on click
      shockwavesRef.current.push({
        x: e.clientX,
        y: e.clientY,
        radius: 5,
        maxRadius: 180,
        alpha: 0.6,
      });
    };

    window.addEventListener('resize', handleResize);
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('click', handleClick);

    // Initialize physics nodes with subtle colors
    const numParticles = window.innerWidth < 768 ? 24 : 50;
    const particles: Particle[] = Array.from({ length: numParticles }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.5,
      vy: (Math.random() - 0.5) * 0.5,
      radius: Math.random() * 2.2 + 1.2,
      baseAlpha: Math.random() * 0.35 + 0.15,
      color: PALETTE[Math.floor(Math.random() * PALETTE.length)],
    }));

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      const isDark = theme === 'dark';
      const defaultNodeColor = isDark ? '255, 255, 255' : '15, 23, 42';

      // Update & render shockwaves
      shockwavesRef.current.forEach((sw, sIdx) => {
        sw.radius += 4;
        sw.alpha *= 0.94;

        ctx.beginPath();
        ctx.arc(sw.x, sw.y, sw.radius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(${isDark ? '100, 210, 255' : '10, 132, 255'}, ${sw.alpha * 0.4})`;
        ctx.lineWidth = 2;
        ctx.stroke();

        // Push particles from shockwave
        particles.forEach((p) => {
          const dx = p.x - sw.x;
          const dy = p.y - sw.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (Math.abs(dist - sw.radius) < 30 && dist > 0) {
            p.x += (dx / dist) * 4;
            p.y += (dy / dist) * 4;
          }
        });

        if (sw.alpha < 0.01 || sw.radius > sw.maxRadius) {
          shockwavesRef.current.splice(sIdx, 1);
        }
      });

      particles.forEach((p, idx) => {
        if (!reducedMotion) {
          p.x += p.vx;
          p.y += p.vy;

          if (p.x < 0) p.x = width;
          if (p.x > width) p.x = 0;
          if (p.y < 0) p.y = height;
          if (p.y > height) p.y = 0;

          // Mouse dynamic magnetic / repulsion force
          const dx = mouseRef.current.x - p.x;
          const dy = mouseRef.current.y - p.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 160 && dist > 0) {
            const force = (160 - dist) / 160;
            p.x -= (dx / dist) * force * 2.2;
            p.y -= (dy / dist) * force * 2.2;
          }
        }

        // Draw particle dot with subtle glowing color
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${p.color}, ${p.baseAlpha})`;
        ctx.fill();

        // Connect nearby nodes
        for (let j = idx + 1; j < particles.length; j++) {
          const p2 = particles[j];
          const dx = p.x - p2.x;
          const dy = p.y - p2.y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < 140) {
            const alpha = (1 - dist / 140) * 0.12;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.strokeStyle = `rgba(${p.color}, ${alpha})`;
            ctx.lineWidth = 0.8;
            ctx.stroke();
          }
        }
      });

      animationFrameId = requestAnimationFrame(render);
    };

    animationFrameId = requestAnimationFrame(render);

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('click', handleClick);
      cancelAnimationFrame(animationFrameId);
    };
  }, [reducedMotion, theme]);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-0 opacity-70 transition-opacity duration-500"
    />
  );
};
